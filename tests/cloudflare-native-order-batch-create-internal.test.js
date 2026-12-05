'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{randomUUID}=require('node:crypto');
const api=import('../cloudflare/native-order-batch-create-internal.mjs');
function fixture(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');
 db.exec(fs.readFileSync(path.join(__dirname,'../cloudflare/migrations/0001_initial_v3.sql'),'utf8'));
 const loc=randomUUID(),other=randomUUID(),id=randomUUID(),hash='a'.repeat(64),csrf='b'.repeat(43);
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(loc,'store');
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(other,'other');
 db.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').run(id,'staff','staff','staff','synthetic','synthetic');
 db.prepare('INSERT INTO user_locations(user_id,location_id) VALUES(?,?)').run(id,loc);
 db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)').run(hash,csrf,id,'2999-01-01T00:00:00.000Z');
 const items=Array.from({length:60},(_,i)=>{
  const ingredient_id=randomUUID();db.prepare('INSERT INTO ingredients(id,sku,name,unit) VALUES(?,?,?,?)').run(ingredient_id,'sku'+i,'ingredient'+i,'kg');
  return {ingredient_id,qty:1.125,supplier:i%2?'肉商':'菜商'};
 });
 const principal={id,role:'staff',token_hash:hash,csrf};
 const options={};
 const adapter={prepare(sql){return {bind:(...args)=>({run:()=>db.prepare(sql).run(...args)})};},
  async batch(steps){
   assert.equal(steps.length,4);options.before?.();db.exec('BEGIN IMMEDIATE');
   try{const result=steps.map((s,i)=>{if(options.failAt===i)throw Error('injected');return {meta:s.run()};});
    db.exec('COMMIT');return options.badReceipt?[]:result;
   }catch(e){db.exec('ROLLBACK');throw e;}
  }};
 const snapshot=()=>({orders:db.prepare('SELECT * FROM purchase_orders ORDER BY id').all(),audit:db.prepare('SELECT * FROM audit_logs ORDER BY id').all(),stock:db.prepare('SELECT * FROM stock_moves').all()});
 const create=async(data={location_id:loc,items},key=randomUUID(),p=principal)=>(await api).createNativeOrderBatchInternal(adapter,p,data,key);
 return {db,loc,other,items,principal,options,snapshot,create};
}
test('60 items use four statements, two complete groups and exact audit, replay never duplicates',async t=>{
 const f=fixture(t),key=randomUUID(),data={location_id:f.loc,items:f.items};
 const out=await f.create(data,key);
 assert.equal(out.request_id,key);assert.equal(out.groups.length,2);
 assert.deepEqual(out.groups.map(g=>g.item_count),[30,30]);
 const s=f.snapshot();assert.equal(s.orders.length,60);assert.equal(s.audit.length,3);assert.equal(s.stock.length,0);
 for(const g of out.groups){
  const rows=s.orders.filter(r=>r.number.startsWith(g.number+'-')).sort((a,b)=>a.number.localeCompare(b.number));
  assert.deepEqual(rows.map(r=>r.id),g.ids);assert(rows.every(r=>r.supplier===g.supplier&&r.status==='requested'));
  assert.equal(s.audit.filter(a=>a.entity_id===g.ids[0]&&a.action==='order.batch-create').length,1);
 }
 await assert.rejects(()=>f.create(data,key));assert.deepEqual(f.snapshot(),s);
});
test('duplicate ingredient, malformed payload, quantity precision, control characters and oversized batches fail before mutation',async t=>{
 const f=fixture(t),item=f.items[0],before=f.snapshot();
 for(const items of [[],[item,item],[{...item,qty:0}],[{...item,qty:0.0001}],[{...item,supplier:'a\nb'}],[{...item,extra:1}],[...f.items,item]])
  await assert.rejects(()=>f.create({location_id:f.loc,items}),/E_ORDER_BATCH_INVALID/);
 assert.deepEqual(f.snapshot(),before);
});
test('outside store, revoked session, rotated CSRF, inactive ingredient and transaction failure roll back',async t=>{
 for(const kind of ['store','session','csrf','ingredient',0,1,2,3])await t.test(String(kind),async sub=>{
  const f=fixture(sub),before=f.snapshot();
  if(kind==='session')f.options.before=()=>f.db.exec('DELETE FROM sessions');
  else if(kind==='csrf')f.options.before=()=>f.db.prepare('UPDATE sessions SET csrf_token=?').run('c'.repeat(43));
  else if(kind==='ingredient')f.options.before=()=>f.db.prepare('UPDATE ingredients SET active=0 WHERE id=?').run(f.items[0].ingredient_id);
  else if(typeof kind==='number')f.options.failAt=kind;
  await assert.rejects(()=>f.create({location_id:kind==='store'?f.other:f.loc,items:f.items.slice(0,3)}));
  assert.deepEqual(f.snapshot(),before);
 });
});
test('ambiguous successful transaction receipt never authorizes retry',async t=>{
 const f=fixture(t),key=randomUUID(),data={location_id:f.loc,items:f.items.slice(0,2)};
 f.options.badReceipt=true;await assert.rejects(()=>f.create(data,key),/UNCERTAIN_NO_RETRY/);
 const s=f.snapshot();assert.equal(s.orders.length,2);f.options.badReceipt=false;
 await assert.rejects(()=>f.create(data,key));assert.deepEqual(f.snapshot(),s);
});
