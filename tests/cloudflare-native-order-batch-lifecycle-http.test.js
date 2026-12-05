'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto');
const worker=import('../cloudflare/worker.mjs'),site='https://orders.example.workers.dev';
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');
 db.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/migrations/0001_initial_v3.sql'),'utf8'));
 const ids=Object.fromEntries(['manager','staff','peer','other','store','outside','ing','ing2'].map(k=>[k,randomUUID()]));
 const sessions={};
 for(const l of ['store','outside'])db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(ids[l],l);
 for(const i of ['ing','ing2'])db.prepare('INSERT INTO ingredients(id,sku,name,unit) VALUES(?,?,?,?)').run(ids[i],i,i,'公斤');
 for(const [who,role,l] of [['manager','manager','store'],['staff','staff','store'],['peer','staff','store'],['other','manager','outside']]){
  db.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').run(ids[who],who,who,role,'synthetic','synthetic');
  db.prepare('INSERT INTO user_locations(user_id,location_id) VALUES(?,?)').run(ids[who],ids[l]);
  const token=randomBytes(32).toString('base64url'),csrf=randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)')
   .run(createHash('sha256').update(token).digest('hex'),csrf,ids[who],'2999-01-01T00:00:00.000Z');
  sessions[who]={cookie:'__Host-restaurant_session='+token,csrf};
 }
 const number='POB-'+randomUUID().replaceAll('-','').toUpperCase();
 for(const [i,ing] of ['ing','ing2'].entries())db.prepare('INSERT INTO purchase_orders(id,number,location_id,ingredient_id,supplier,qty,created_by) VALUES(?,?,?,?,?,?,?)')
  .run(randomUUID(),number+'-00'+(i+1),ids.store,ids[ing],'Vendor',i+1,ids.staff);
 const opt={},stmt=(sql,a=[])=>({first:async()=>db.prepare(sql).get(...a),all:async()=>({results:db.prepare(sql).all(...a)}),run:()=>db.prepare(sql).run(...a)});
 const env={CLOUD_AUTH_PHASE:'native-production',CLOUD_NATIVE_LOGIN_GATE:'operator-released',
  NATIVE_AUTH_SOURCE_PEPPER:'synthetic-order-change-pepper-long-enough',CLOUD_NATIVE_ORDER_WRITE_GATE:'operator-released',
  CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:'operator-released',DB:{prepare(sql){return {...stmt(sql),bind:(...a)=>stmt(sql,a)};},
   async batch(steps){opt.before?.();db.exec('BEGIN IMMEDIATE');try{const out=steps.map((s,i)=>{
    if(opt.failAt===i)throw Error('synthetic failure');return {meta:s.run()};});
    db.exec('COMMIT');return opt.badReceipt?[]:out;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 const send=async(who,action='order.batch-approve',expected_status='requested',options={})=>{
  const s=sessions[who]??{},key=options.key??randomUUID(),method=options.method??'POST';
  const headers={origin:site,'sec-fetch-site':'same-origin','content-type':'application/json','x-idempotency-key':key,
   ...(s.cookie?{cookie:s.cookie,'x-csrf-token':s.csrf}:{}),...options.headers};
  return (await worker).default.fetch(new Request(site+(options.url??'/api/order-batch/change'),{method,headers,
   ...(method==='POST'?{body:options.raw??JSON.stringify(options.body??{action,data:{number,expected_status}})}:{})}),options.env??env);
 };
 const read=async who=>(await worker).default.fetch(new Request(site+'/api/order-batch?number='+number,
  {headers:{'sec-fetch-site':'same-origin',cookie:sessions[who].cookie}}),env);
 const snapshot=()=>({orders:db.prepare('SELECT * FROM purchase_orders ORDER BY number').all(),
  moves:db.prepare('SELECT * FROM stock_moves ORDER BY reference_id').all(),audit:db.prepare('SELECT * FROM audit_logs ORDER BY id').all()});
 return {db,ids,env,opt,send,read,snapshot,number};
}
test('manager approval, staff own LINE confirmation, whole receipt and readonly audit projection',async t=>{
 const f=fixture(t),key=randomUUID();
 const a=await f.send('manager','order.batch-approve','requested',{key:key.toUpperCase()});assert.equal(a.status,200);
 const receipt=(await a.json()).result;assert.deepEqual(receipt,{number:f.number,item_count:2,status:'approved',request_id:key});
 assert.equal((await f.send('peer','order.batch-mark-sent','approved')).status,404);
 assert.equal((await f.send('other','order.batch-receive','approved')).status,404);
 assert.equal((await f.send('staff','order.batch-mark-sent','approved')).status,200);
 let detail=await (await f.read('staff')).json();assert.deepEqual(detail.states,['approved']);
 assert.equal(detail.line_manual_confirmation.actor_name,'staff');
 const before=f.snapshot();assert.equal(before.moves.length,0);
 assert.equal((await f.send('staff','order.batch-mark-sent','approved')).status,503);assert.deepEqual(f.snapshot(),before);
 assert.equal((await f.send('manager','order.batch-receive','approved')).status,200);
 detail=await (await f.read('staff')).json();assert.deepEqual(detail.states,['received']);
 const s=f.snapshot();assert.equal(s.moves.length,2);assert.equal(s.audit.length,3);
 assert.equal((await f.send('manager','order.batch-receive','approved')).status,409);assert.deepEqual(f.snapshot(),s);
});
test('default-off gate, origin, role, session, CSRF and input checks',async t=>{
 const f=fixture(t),s=f.snapshot();
 for(const gate of ['CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE','CLOUD_NATIVE_ORDER_WRITE_GATE','CLOUD_NATIVE_LOGIN_GATE'])
  assert.equal((await f.send('manager',undefined,undefined,{env:{...f.env,[gate]:undefined}})).status,503);
 assert.equal((await f.send('none')).status,401);assert.equal((await f.send('staff')).status,403);
 for(const [options,status] of [[{method:'GET'},405],[{headers:{origin:'https://other.example'}},403],
  [{headers:{'x-csrf-token':'bad'}},403],[{headers:{'sec-fetch-site':'cross-site'}},403],
  [{headers:{authorization:'Bearer fake'}},403],[{headers:{'content-encoding':'gzip'}},415],
  [{headers:{'content-length':'9999'}},413],[{raw:'x'.repeat(2049)},400],
  [{url:'/api/order-batch/change?x=1'},400],[{key:'bad'},400],
  [{body:{action:'order.batch-approve',data:{number:f.number,expected_status:'requested',prices:{}}}},400]])
  assert.equal((await f.send('manager',undefined,undefined,options)).status,status);
 assert.deepEqual(f.snapshot(),s);
});
test('cancel approved group, stale auth and uncertain receive receipt never duplicate stock',async t=>{
 const f=fixture(t);assert.equal((await f.send('manager')).status,200);
 const s=f.snapshot();f.opt.failAt=2;
 assert.equal((await f.send('manager','order.batch-receive','approved')).status,503);assert.deepEqual(f.snapshot(),s);
 delete f.opt.failAt;f.opt.badReceipt=true;
 const key=randomUUID();
 assert.equal((await f.send('manager','order.batch-receive','approved',{key})).status,503);
 const done=f.snapshot();assert.equal(done.moves.length,2);f.opt.badReceipt=false;
 assert.equal((await f.send('manager','order.batch-receive','approved',{key})).status,409);assert.deepEqual(f.snapshot(),done);
});
test('approved cancellation does not add stock and retains manual confirmation',async t=>{
 const f=fixture(t);assert.equal((await f.send('manager')).status,200);
 assert.equal((await f.send('staff','order.batch-mark-sent','approved')).status,200);
 assert.equal((await f.send('manager','order.batch-cancel','approved')).status,200);
 const d=await (await f.read('staff')).json();assert.deepEqual(d.states,['cancelled']);assert(d.line_manual_confirmation);
 assert.equal(f.snapshot().moves.length,0);
});
