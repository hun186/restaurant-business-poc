'use strict';
// One common business scenario; isolated SQLite and browser Demo VM, plus
// actual Native Worker with synthetic transactional SQLite D1 adapter.
// This is not a deployed Cloudflare D1 or browser UAT.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const {DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto');
const {openDb}=require('../src/db'),{command,rows,scope}=require('../src/service'),{details}=require('../src/order-batches');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const worker=import('../cloudflare/worker.mjs'),ui=import('../vercel-demo/native-order-batch-workspace-ui.mjs');
const names=['食材甲','食材乙','食材丙'],vendor='驗收蔬果商',other='驗收肉品商',date='2020-01-02';
async function local(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'batch-parity-'));
 const {db}=openDb(dir);t.after(()=>{db.close();fs.rmSync(dir,{recursive:true,force:true});});
 const owner=db.prepare("SELECT id,username,role FROM users WHERE username='owner'").get();
 const loc=db.prepare('SELECT id FROM locations LIMIT 1').get().id;
 const ids=names.map((name,i)=>command(db,owner,'ingredient.create',{name,sku:'parity-'+i,unit:'公斤',min_stock:3}).id);
 return {loc,ids,send:async(action,data)=>{try{return {ok:true,result:command(db,owner,action,data)}}catch{return {ok:false}}},
  detail:async number=>details(db,owner,number,scope),data:async entity=>rows(db,owner,entity)};
}
async function demo(){
 const storage=new Map(),window={fetch:async()=>{throw Error('REAL_NETWORK_DISALLOWED')},confirm:()=>true};
 const ctx=vm.createContext({window,sessionStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  location:{href:'https://demo.example.invalid/'},URL,Response,Date,console});
 for(const f of ['pricing-demo.js','backup-demo.js','order-batch-demo.js','stock-v4-demo.js','mock.js'])vm.runInContext(read('vercel-demo/'+f),ctx,{filename:f});
 const send=async(action,data)=>{const r=await window.fetch('/api/command',{method:'POST',body:JSON.stringify({action,data})});return {ok:r.ok,result:(await r.json()).result};};
 return {loc:'l1',ids:['i1','i3','i2'],send,detail:async number=>(await window.fetch('/api/order-batch?number='+number)).json(),
  data:async entity=>(await (await window.fetch('/api/data?entity='+entity)).json()).rows};
}
async function native(t){
 const db=new DatabaseSync(':memory:');t.after(()=>db.close());db.exec('PRAGMA foreign_keys=ON');db.exec(read('cloudflare/migrations/0001_initial_v3.sql'));
 const loc=randomUUID(),id=randomUUID(),ids=names.map(()=>randomUUID()),token=randomBytes(32).toString('base64url'),csrf=randomBytes(32).toString('base64url');
 db.prepare('INSERT INTO locations(id,name) VALUES(?,?)').run(loc,'驗收門市');
 db.prepare('INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)').run(id,'owner','Owner','owner','synthetic','synthetic');
 db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)').run(createHash('sha256').update(token).digest('hex'),csrf,id,'2999-01-01T00:00:00.000Z');
 for(const [i,ingredient] of ids.entries())db.prepare('INSERT INTO ingredients(id,sku,name,unit,min_stock) VALUES(?,?,?,?,?)').run(ingredient,'parity-'+i,names[i],'公斤',3);
 const stmt=(sql,a=[])=>({first:async()=>db.prepare(sql).get(...a),all:async()=>({results:db.prepare(sql).all(...a)}),run:()=>db.prepare(sql).run(...a)});
 const env={CLOUD_AUTH_PHASE:'native-production',CLOUD_NATIVE_LOGIN_GATE:'operator-released',NATIVE_AUTH_SOURCE_PEPPER:'synthetic-parity-pepper-long-enough',
  CLOUD_NATIVE_ORDER_WRITE_GATE:'operator-released',CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:'operator-released',CLOUD_NATIVE_PRICE_WRITE_GATE:'operator-released',
  DB:{prepare(sql){return {...stmt(sql),bind:(...a)=>stmt(sql,a)};},async batch(steps){db.exec('BEGIN IMMEDIATE');try{const out=steps.map(s=>({meta:s.run()}));db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 const site='https://orders.example.workers.dev',headers={origin:site,'sec-fetch-site':'same-origin',cookie:'__Host-restaurant_session='+token};
 const request=async(url,body)=>{const opt=body?{method:'POST',headers:{...headers,'content-type':'application/json','x-csrf-token':csrf,'x-idempotency-key':randomUUID()},body:JSON.stringify(body)}:{headers};
  const r=await (await worker).default.fetch(new Request(site+url,opt),env);return {ok:r.ok,body:await r.json()};};
 const send=async(action,data)=>{const url=action==='order.batch-create'?'/api/order-batch/create':data.prices?'/api/order-batch/receive-priced':'/api/order-batch/change';
  const r=await request(url,{action,data});return {ok:r.ok,result:r.body.result};};
 return {loc,ids,send,detail:async number=>(await request('/api/order-batch?number='+number)).body,
  data:async entity=>{const r=await request('/api/data?entity='+entity);assert(r.ok,entity);return r.body.rows;},
  evidence:entity=>{assert(['stock_moves','ingredient_prices'].includes(entity));return db.prepare('SELECT * FROM '+entity).all();}};
}
function normalizedPrice(p){return {ingredient_id:p.ingredient_id,location_id:p.location_id,supplier:p.supplier,price_date:p.price_date,unit:p.unit,price_cents:p.price_cents??Math.round(p.unit_price_twd*100)};}
async function scenario(f,variant){
 const [a,b,c]=f.ids,loc=f.loc,items=[{ingredient_id:a,qty:12,supplier:vendor},{ingredient_id:b,qty:8,supplier:vendor},{ingredient_id:c,qty:5,supplier:other}];
 const baselinePrices=(await f.data('ingredient_prices')).length;
 const initialMoves=(await f.data('stock_moves')).length;
 const create=await f.send('order.batch-create',{location_id:loc,items});assert(create.ok);
 const groups=create.result.groups;assert.equal(groups.length,2);
 const g=groups.find(x=>x.supplier===vendor),h=groups.find(x=>x.supplier===other);
 assert.equal(g.item_count,2);assert.equal(h.item_count,1);
 const detail=()=>f.detail(g.number);
 const act=(action,expected_status,extra={})=>f.send(action,{number:g.number,expected_status,...extra});
 let d=await detail();assert.deepEqual(Array.from(d.states),['requested']);assert.equal(d.rows.length,2);assert.equal(d.line_manual_confirmation,null);
 assert.equal((await act('order.batch-mark-sent','requested')).ok,false);
 assert.equal((await act('order.batch-receive','requested')).ok,false);
 assert((await act('order.batch-approve','requested')).ok);
 d=await detail();assert.deepEqual(Array.from(d.states),['approved']);assert.equal(d.line_manual_confirmation,null);
 const first=d.rows.find(r=>r.ingredient_id===a),second=d.rows.find(r=>r.ingredient_id===b);
 assert(first&&second);
 const line=variant==='native'?(await ui).nativeLineDraft(d):(()=>{const ctx=vm.createContext({window:{},console}),dir=variant==='local'?'public':'vercel-demo';vm.runInContext(read(dir+'/order-batch-presentation.js'),ctx);vm.runInContext(read(dir+'/order-batch-ui.js'),ctx);return ctx.window.OrderBatchUI.lineText(d);})();
 assert(line.includes(vendor));assert(line.includes(g.number));assert(line.includes(first.ingredient_name+'：12 公斤'));assert(line.includes(second.ingredient_name+'：8 公斤'));assert(!line.includes(other));
 assert.equal((await detail()).line_manual_confirmation,null);
 assert((await act('order.batch-mark-sent','approved')).ok);assert((await detail()).line_manual_confirmation);
 assert.equal((await act('order.batch-mark-sent','approved')).ok,false);
 assert.equal((await f.data('stock_moves')).length,initialMoves);
 const price={unit_price_twd:'12.34',unit:'公斤',price_date:date};
 const invalid={...price,unit_price_twd:'invalid'};
 assert.equal((await act('order.batch-receive','approved',{prices:{[first.id]:price,[second.id]:invalid}})).ok,false);
 assert.deepEqual(Array.from((await detail()).states),['approved']);assert.equal((await f.data('stock_moves')).length,initialMoves);
 assert.equal((await f.data('ingredient_prices')).length,baselinePrices);
 assert((await act('order.batch-receive','approved',{prices:{[first.id]:price}})).ok);
 d=await detail();assert.deepEqual(Array.from(d.states),['received']);assert(d.line_manual_confirmation);
 const visibleMoves=await f.data('stock_moves');
 const ledger=f.evidence?f.evidence('stock_moves'):visibleMoves;
 const moves=ledger.filter(m=>m.move_type==='purchase'&&d.rows.some(r=>r.id===m.reference_id));
 if(f.evidence){
  const projected=visibleMoves.filter(m=>m.move_type==='purchase'&&d.rows.some(r=>r.ingredient_name===m.ingredient_name));
  assert.equal(projected.length,2);assert.deepEqual(projected.map(m=>Number(m.qty_delta)).sort((x,y)=>x-y),[8,12]);
  assert(projected.every(m=>!Object.hasOwn(m,'reference_id')),'Native deliberately omits internal reference IDs');
 }
 assert.equal(moves.length,2);assert.deepEqual(moves.map(m=>Number(m.qty_delta)).sort((x,y)=>x-y),[8,12]);
 const visiblePrices=await f.data('ingredient_prices');
 const prices=(f.evidence?f.evidence('ingredient_prices'):visiblePrices).filter(p=>p.supplier===vendor&&p.price_date===date);
 if(f.evidence){
  const projected=visiblePrices.filter(p=>p.supplier===vendor&&p.price_date===date);
  assert.equal(projected.length,1);assert.equal(projected[0].ingredient_name,first.ingredient_name);
  assert.equal(projected[0].unit_price_twd,12.34);assert.equal(projected[0].source,'receiving');
  assert.equal(prices[0].reference_id,first.id);
  assert(!Object.hasOwn(projected[0],'reference_id'),'Native price projection omits internal IDs');
 }
 assert.equal(prices.length,1);
 assert.deepEqual(normalizedPrice(prices[0]),{ingredient_id:a,location_id:loc,supplier:vendor,price_date:date,unit:'公斤',price_cents:1234});
 assert.equal((await act('order.batch-receive','approved',{prices:{[first.id]:price}})).ok,false);
 assert.equal((await f.data('stock_moves')).length,initialMoves+2);
 assert.equal((await f.data('ingredient_prices')).length,baselinePrices+1);
 assert.deepEqual(Array.from((await f.detail(h.number)).states),['requested']);
 assert((await f.send('order.batch-cancel',{number:h.number,expected_status:'requested'})).ok);
 assert.deepEqual(Array.from((await f.detail(h.number)).states),['cancelled']);
 return {groups:2,received:2,cancelled:1,purchaseDeltas:[8,12],priceCents:1234,manualConfirmation:true};
}
test('same supplier-split business scenario in Local, Vercel Demo and Native Worker',async t=>{
 const outcomes=[];
 for(const [name,fixture] of [['local',local],['demo',demo],['native',native]])await t.test(name,async sub=>{outcomes.push(await scenario(await fixture(sub),name));});
 assert.equal(outcomes.length,3);assert.deepEqual(outcomes[0],outcomes[1]);assert.deepEqual(outcomes[1],outcomes[2]);
});
