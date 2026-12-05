'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto');
const worker=import('../cloudflare/worker.mjs'),site='https://orders.example.workers.dev';
async function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');
 db.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/migrations/0001_initial_v3.sql'),'utf8'));
 const ids=Object.fromEntries(['owner','manager','staff','otherStaff','store','other','ing','ing2'].map(k=>[k,randomUUID()]));
 const sessions={};
 for(const l of ['store','other'])db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(ids[l],l);
 for(const i of ['ing','ing2'])db.prepare('INSERT INTO ingredients(id,sku,name,unit) VALUES(?,?,?,?)').run(ids[i],i,i,'kg');
 for(const [name,role,location] of [['owner','owner',null],['manager','manager','store'],['staff','staff','store'],['otherStaff','staff','other']]){
  db.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').run(ids[name],name,name,role,'synthetic','synthetic');
  if(location)db.prepare('INSERT INTO user_locations(user_id,location_id) VALUES(?,?)').run(ids[name],ids[location]);
  const token=randomBytes(32).toString('base64url'),csrf=randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)')
   .run(createHash('sha256').update(token).digest('hex'),csrf,ids[name],new Date(Date.now()+3600000).toISOString());
  sessions[name]='__Host-restaurant_session='+token;
 }
 const stmt=(sql,a=[])=>({first:async()=>db.prepare(sql).get(...a),all:async()=>({results:db.prepare(sql).all(...a)})});
 const env={CLOUD_AUTH_PHASE:'native-production',CLOUD_NATIVE_LOGIN_GATE:'operator-released',
  CLOUD_NATIVE_ORDER_WRITE_GATE:'operator-released',NATIVE_AUTH_SOURCE_PEPPER:'synthetic-order-batch-test-pepper-long-enough',DB:{async batch(){assert.fail('read-only must not batch');},prepare(sql){assert.match(sql,/^(SELECT|WITH)\b/);return {...stmt(sql),bind:(...a)=>stmt(sql,a)};}}};
 const call=async(who,url,e=env,headers={},method='GET')=>(await worker).default.fetch(new Request(site+url,
  {method,headers:{'sec-fetch-site':'same-origin',...(sessions[who]?{cookie:sessions[who]}:{}),...headers}}),e);
 const group='POB-'+randomUUID().replaceAll('-','').toUpperCase();
 const insert=(n,ing='ing',store='store',who='staff',supplier='Vendor',status='approved')=>{
  const id=randomUUID();db.prepare('INSERT INTO purchase_orders(id,number,location_id,ingredient_id,supplier,qty,status,created_by) VALUES(?,?,?,?,?,?,?,?)')
   .run(id,group+'-'+n,ids[store],ids[ing],supplier,2,status,ids[who]);return id;};
 const price=(supplier,date,store='store',ing='ing')=>db.prepare('INSERT INTO ingredient_prices(id,ingredient_id,location_id,price_date,price_cents,unit,supplier,source) VALUES(?,?,?,?,?,?,?,?)')
   .run(randomUUID(),ids[ing],ids[store],date,12345,'kg',supplier,'manual');
 return {db,ids,env,call,group,insert,price};
}
test('supplier suggestions are scoped, date-effective, and never disclose price',async t=>{
 const f=await fixture(t),url='/api/order-batch/suggestions?location_id='+f.ids.store;
 f.price('old','2000-01-01');f.price('latest','2001-01-01');f.price('','2002-01-01');
 f.price('future','2999-01-01');f.price('other private','2003-01-01','other');
 const r=await f.call('staff',url);assert.equal(r.status,200);const data=await r.json();
 assert.equal(data.rows.length,1);assert.equal(data.rows[0].supplier,'latest');
 assert.deepEqual(Object.keys(data.rows[0]).sort(),['ingredient_id','ingredient_name','location_id','supplier','unit']);
 assert.equal((await f.call('otherStaff',url)).status,403);
 assert.equal((await f.call('none',url)).status,401);
 assert.equal((await f.call('owner',url,{...f.env,CLOUD_NATIVE_ORDER_WRITE_GATE:undefined})).status,503);
 assert.equal((await f.call('owner',url,f.env,{'sec-fetch-site':'cross-site'})).status,403);
 assert.equal((await f.call('owner',url+'&location_id='+f.ids.other)).status,400);
 assert.equal((await f.call('owner',url,f.env,{},'POST')).status,405);
 f.db.prepare('UPDATE locations SET active=0 WHERE id=?').run(f.ids.store);
 assert.equal((await f.call('staff',url)).status,403);
 assert.deepEqual((await (await f.call('owner',url)).json()).rows,[]);
});
test('complete old group, scoped own staff access, manual confirmation and corruption fail closed',async t=>{
 const f=await fixture(t),url='/api/order-batch?number='+f.group;
 const first=f.insert('001');f.insert('002','ing2');
 for(let i=0;i<510;i++)f.db.prepare('INSERT INTO purchase_orders(id,number,location_id,ingredient_id,supplier,qty,created_by) VALUES(?,?,?,?,?,?,?)')
  .run(randomUUID(),'PO-OTHER-'+i,f.ids.store,f.ids.ing,'Other',1,f.ids.manager);
 for(const who of ['owner','manager','staff']){
  const r=await f.call(who,url);assert.equal(r.status,200);const data=await r.json();
  assert.equal(data.rows.length,2);assert.deepEqual(data.states,['approved']);assert.equal(data.line_manual_confirmation,null);
  assert(!JSON.stringify(data).includes('created_by'));assert.equal(r.headers.get('cache-control'),'private, no-store, max-age=0');
 }
 assert.equal((await f.call('otherStaff',url)).status,404);
 f.db.prepare('INSERT INTO audit_logs(id,actor_name,action,entity,entity_id,location_id,detail) VALUES(?,?,?,?,?,?,?)')
  .run(randomUUID(),'operator','order.batch-mark-sent','purchase_orders',first,f.ids.store,JSON.stringify({number:f.group,manual_confirmation:true}));
 assert.equal((await (await f.call('staff',url)).json()).line_manual_confirmation.actor_name,'operator');
 f.db.prepare('UPDATE purchase_orders SET status=? WHERE number=?').run('requested',f.group+'-002');
 assert.equal((await f.call('manager',url)).status,409);
 f.db.prepare('UPDATE purchase_orders SET status=?,location_id=? WHERE number=?').run('approved',f.ids.other,f.group+'-002');
 assert.equal((await f.call('manager',url)).status,404);
 assert.equal((await f.call('owner',url)).status,404);
});
test('gap or malformed suffix never gives a partial group',async t=>{
 const f=await fixture(t),url='/api/order-batch?number='+f.group;
 f.insert('001');f.insert('003','ing2');assert.equal((await f.call('owner',url)).status,409);
 f.db.prepare('UPDATE purchase_orders SET number=? WHERE number=?').run(f.group+'-bad',f.group+'-003');
 assert.equal((await f.call('owner',url)).status,409);
});
