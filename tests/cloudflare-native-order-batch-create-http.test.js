'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto');
const worker=import('../cloudflare/worker.mjs'),site='https://orders.example.workers.dev';
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');
 db.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/migrations/0001_initial_v3.sql'),'utf8'));
 const loc=randomUUID(),other=randomUUID(),id=randomUUID(),token=randomBytes(32).toString('base64url'),csrf=randomBytes(32).toString('base64url');
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(loc,'store');
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(other,'other');
 db.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').run(id,'staff','staff','staff','synthetic','synthetic');
 db.prepare('INSERT INTO user_locations(user_id,location_id) VALUES(?,?)').run(id,loc);
 db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)')
  .run(createHash('sha256').update(token).digest('hex'),csrf,id,'2999-01-01T00:00:00.000Z');
 const items=Array.from({length:60},(_,i)=>{const ingredient_id=randomUUID();
  db.prepare('INSERT INTO ingredients(id,sku,name,unit) VALUES(?,?,?,?)').run(ingredient_id,'sku'+i,'食材'+i,'公斤');
  return {ingredient_id,qty:1.125,supplier:(i%2?'菜':'肉').repeat(120)};});
 const opt={},stmt=(sql,args=[])=>({first:async()=>db.prepare(sql).get(...args),
  all:async()=>({results:db.prepare(sql).all(...args)}),run:()=>db.prepare(sql).run(...args)});
 const env={CLOUD_AUTH_PHASE:'native-production',CLOUD_NATIVE_LOGIN_GATE:'operator-released',
  NATIVE_AUTH_SOURCE_PEPPER:'synthetic-order-batch-pepper-long-enough',CLOUD_NATIVE_ORDER_WRITE_GATE:'operator-released',
  CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:'operator-released',DB:{prepare(sql){return {...stmt(sql),bind:(...a)=>stmt(sql,a)};},
  async batch(steps){opt.before?.();db.exec('BEGIN IMMEDIATE');try{const out=steps.map(s=>({meta:s.run()}));
   db.exec('COMMIT');return opt.badReceipt?[]:out;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 const command={action:'order.batch-create',data:{location_id:loc,items}};
 const send=async({body=command,key=randomUUID(),headers={},e=env,url='/api/order-batch/create',method='POST',raw,anonymous=false}={})=>{
  const h={origin:site,'sec-fetch-site':'same-origin','content-type':'application/json',
   'x-idempotency-key':key,'x-csrf-token':csrf,...(anonymous?{}:{cookie:'__Host-restaurant_session='+token}),...headers};
  return (await worker).default.fetch(new Request(site+url,{method,headers:h,
   ...(method==='POST'?{body:raw??JSON.stringify(body)}:{})}),e);
 };
 const read=async number=>(await worker).default.fetch(new Request(site+'/api/order-batch?number='+number,{headers:{
  'sec-fetch-site':'same-origin',cookie:'__Host-restaurant_session='+token}}),env);
 const snapshot=()=>({orders:db.prepare('SELECT * FROM purchase_orders ORDER BY id').all(),
  audits:db.prepare('SELECT * FROM audit_logs ORDER BY id').all(),stock:db.prepare('SELECT * FROM stock_moves').all()});
 return {db,env,loc,other,items,command,send,read,snapshot,opt};
}
test('60 maximum Chinese supplier lines accepted and exact complete group can be read',async t=>{
 const f=fixture(t),key=randomUUID();assert(Buffer.byteLength(JSON.stringify(f.command))>8192);
 const r=await f.send({key:key.toUpperCase()});assert.equal(r.status,200);
 const result=(await r.json()).result;assert.equal(result.request_id,key);assert.equal(result.groups.length,2);
 assert.deepEqual(result.groups.map(g=>g.item_count),[30,30]);
 for(const g of result.groups){const r=await f.read(g.number);assert.equal(r.status,200);
  const group=await r.json();assert.equal(group.rows.length,30);assert.deepEqual(group.states,['requested']);}
 const s=f.snapshot();assert.equal(s.orders.length,60);assert.equal(s.audits.length,3);assert.equal(s.stock.length,0);
 assert.equal((await f.send({key})).status,503);assert.deepEqual(f.snapshot(),s);
});
test('gates, origin, session, CSRF, scope and malformed HTTP rejected without writes',async t=>{
 const f=fixture(t),before=f.snapshot();
 for(const gate of ['CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE','CLOUD_NATIVE_ORDER_WRITE_GATE','CLOUD_NATIVE_LOGIN_GATE'])
  assert.equal((await f.send({e:{...f.env,[gate]:undefined}})).status,503);
 for(const [options,status] of [[{anonymous:true},401],[{method:'GET'},405],[{headers:{origin:'https://outside.example'}},403],
  [{headers:{'x-csrf-token':'invalid'}},403],[{headers:{'sec-fetch-site':'cross-site'}},403],
  [{headers:{authorization:'Bearer fake'}},403],[{headers:{'content-encoding':'gzip'}},415],
  [{headers:{'content-length':'99999'}},413],[{raw:'x'.repeat(32769)},400],
  [{url:'/api/order-batch/create?x=1'},400],[{key:'bad'},400],
  [{body:{...f.command,data:{...f.command.data,location_id:f.other}}},403],
  [{body:{...f.command,data:{...f.command.data,items:[f.items[0],f.items[0]]}}},400]])
  assert.equal((await f.send(options)).status,status,JSON.stringify(options).slice(0,100));
 assert.deepEqual(f.snapshot(),before);
});
test('uncertain response and late session revocation never permit duplicate orders',async t=>{
 const f=fixture(t),key=randomUUID(),body={...f.command,data:{...f.command.data,items:f.items.slice(0,2)}};
 f.opt.badReceipt=true;assert.equal((await f.send({body,key})).status,503);
 const s=f.snapshot();assert.equal(s.orders.length,2);f.opt.badReceipt=false;
 assert.equal((await f.send({body,key})).status,503);assert.deepEqual(f.snapshot(),s);
 f.opt.before=()=>f.db.exec('DELETE FROM sessions');
 assert.equal((await f.send({body})).status,503);assert.deepEqual(f.snapshot(),s);
});
