'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{randomUUID}=require('node:crypto');
const api=import('../cloudflare/native-order-batch-lifecycle-internal.mjs');
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');
 db.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/migrations/0001_initial_v3.sql'),'utf8'));
 const loc=randomUUID(),other=randomUUID(),manager=randomUUID(),staff=randomUUID(),outsider=randomUUID();
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(loc,'store');
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(other,'other');
 const principals={};
 for(const [id,role,l] of [[manager,'manager',loc],[staff,'staff',loc],[outsider,'staff',other]]){
  const hash=(id.replaceAll('-','')+id.replaceAll('-','')),csrf='a'.repeat(43);
  db.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').run(id,id,id,role,'synthetic','synthetic');
  db.prepare('INSERT INTO user_locations(user_id,location_id) VALUES(?,?)').run(id,l);
  db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)').run(hash,csrf,id,'2999-01-01T00:00:00.000Z');
  principals[id]={id,role,token_hash:hash,csrf};
 }
 const number='POB-'+randomUUID().replaceAll('-','').toUpperCase();
 const ids=[];
 for(let i=0;i<2;i++){
  const ingredient=randomUUID(),id=randomUUID();ids.push(id);
  db.prepare('INSERT INTO ingredients(id,sku,name,unit) VALUES(?,?,?,?)').run(ingredient,'sku'+i,'ingredient'+i,'kg');
  db.prepare('INSERT INTO purchase_orders(id,number,location_id,ingredient_id,supplier,qty,created_by) VALUES(?,?,?,?,?,?,?)')
   .run(id,number+'-00'+(i+1),loc,ingredient,'Vendor',i+1,staff);
 }
 const opt={};
 const adapter={prepare(sql){return {bind:(...args)=>({all:async()=>({results:db.prepare(sql).all(...args)}),run:()=>db.prepare(sql).run(...args)})};},
  async batch(steps){opt.before?.();db.exec('BEGIN IMMEDIATE');
   try{const results=steps.map((s,i)=>{if(opt.failAt===i)throw Error('injected');return {meta:s.run()};});db.exec('COMMIT');return opt.badReceipt?[]:results;}
   catch(e){db.exec('ROLLBACK');throw e;}
  }};
 const change=async(action,expected_status,who=manager,key=randomUUID())=>(await api).changeNativeOrderBatchInternal(adapter,principals[who],{action,data:{number,expected_status}},key);
 const snap=()=>({orders:db.prepare('SELECT * FROM purchase_orders ORDER BY number').all(),moves:db.prepare('SELECT * FROM stock_moves ORDER BY reference_id').all(),audit:db.prepare('SELECT * FROM audit_logs ORDER BY id').all()});
 return {db,loc,other,manager,staff,outsider,ids,number,opt,change,snap,principals};
}
test('approve, manual LINE confirmation and receive whole group with exactly one stock movement per item',async t=>{
 const f=fixture(t);
 await assert.rejects(()=>f.change('order.batch-approve','requested',f.staff),/DENIED/);
 await assert.rejects(()=>f.change('order.batch-mark-sent','approved',f.staff));
 const approval=await f.change('order.batch-approve','requested');assert.equal(approval.status,'approved');
 await assert.rejects(()=>f.change('order.batch-mark-sent','approved',f.outsider),/DENIED/);
 const marked=await f.change('order.batch-mark-sent','approved',f.staff);assert.equal(marked.manual_confirmation,true);
 assert.equal(f.snap().moves.length,0);await assert.rejects(()=>f.change('order.batch-mark-sent','approved',f.staff));
 const received=await f.change('order.batch-receive','approved');assert.equal(received.item_count,2);
 const s=f.snap();assert(s.orders.every(o=>o.status==='received'&&o.approved_by===f.manager&&o.received_at));
 assert.equal(s.moves.length,2);assert.equal(s.audit.length,3);
 for(const o of s.orders){const m=s.moves.find(m=>m.reference_id===o.id);assert.equal(m.qty_delta,o.qty);assert.equal(m.ingredient_id,o.ingredient_id);}
 await assert.rejects(()=>f.change('order.batch-receive','approved'));assert.deepEqual(f.snap(),s);
});
test('cancel approved group keeps manual confirmation but never moves stock',async t=>{
 const f=fixture(t);await f.change('order.batch-approve','requested');await f.change('order.batch-mark-sent','approved',f.staff);
 await f.change('order.batch-cancel','approved');
 const s=f.snap();assert(s.orders.every(o=>o.status==='cancelled'));assert.equal(s.moves.length,0);assert.equal(s.audit.length,3);
});
test('corrupt membership and mixed states do not allow partial operations',async t=>{
 for(const kind of ['gap','store','supplier','state','creator'])await t.test(kind,async sub=>{
  const f=fixture(sub);
  const sql={gap:['number',f.number+'-003'],store:['location_id',f.other],supplier:['supplier','Other'],state:['status','approved'],creator:['created_by',f.outsider]}[kind];
  f.db.prepare('UPDATE purchase_orders SET '+sql[0]+'=? WHERE id=?').run(sql[1],f.ids[1]);const s=f.snap();
  await assert.rejects(()=>f.change('order.batch-approve','requested'));assert.deepEqual(f.snap(),s);
 });
});
test('receive rolls back each of four statements; revoked or changed CSRF fails in transaction',async t=>{
 for(const kind of [0,1,2,3,'session','csrf','ingredient','grant'])await t.test(String(kind),async sub=>{
  const f=fixture(sub);await f.change('order.batch-approve','requested');const s=f.snap();
  if(typeof kind==='number')f.opt.failAt=kind;
  if(kind==='session')f.opt.before=()=>f.db.prepare('DELETE FROM sessions WHERE user_id=?').run(f.manager);
  if(kind==='csrf')f.opt.before=()=>f.db.prepare('UPDATE sessions SET csrf_token=? WHERE user_id=?').run('b'.repeat(43),f.manager);
  if(kind==='ingredient')f.opt.before=()=>f.db.exec('UPDATE ingredients SET active=0');
  if(kind==='grant')f.opt.before=()=>f.db.prepare('DELETE FROM user_locations WHERE user_id=?').run(f.manager);
  await assert.rejects(()=>f.change('order.batch-receive','approved'));assert.deepEqual(f.snap(),s);
 });
});
test('duplicate request and unknown receipt never duplicate stock',async t=>{
 const f=fixture(t),key=randomUUID();await f.change('order.batch-approve','requested');
 f.opt.badReceipt=true;await assert.rejects(()=>f.change('order.batch-receive','approved',f.manager,key),/UNCERTAIN_NO_RETRY/);
 const s=f.snap();assert.equal(s.moves.length,2);f.opt.badReceipt=false;
 await assert.rejects(()=>f.change('order.batch-receive','approved',f.manager,key));assert.deepEqual(f.snap(),s);
});
