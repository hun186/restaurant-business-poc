'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const ui=import('../vercel-demo/native-order-batch-workspace-ui.mjs');
function node(tag){return {tag,children:[],handlers:{},value:'',disabled:false,append(...xs){for(const x of xs)x.parent=this;this.children.push(...xs);},
 replaceChildren(){this.children=[];},remove(){this.parent.children=this.parent.children.filter(x=>x!==this);},addEventListener(k,f){this.handlers[k]=f;},focus(){},select(){}};}
const walk=n=>[n,...n.children.flatMap(walk)];
function group(){const number='POB-'+randomUUID().replaceAll('-','').toUpperCase();
 return {mode:'native_d1',number,supplier:'菜商',location_id:randomUUID(),location_name:'測試店',states:['approved'],line_manual_confirmation:null,
 rows:[{id:randomUUID(),number:number+'-001',ingredient_id:randomUUID(),ingredient_name:'高麗菜',unit:'公斤',qty:2,status:'approved'}]};}
async function fixture(t,enabled=true,role='staff',pricedReceiptEnabled=false){
 const oldDoc=global.document,oldConfirm=global.confirm,oldOpen=global.open;
 global.document={createElement:node};global.confirm=()=>true;const opened=[];global.open=(...x)=>opened.push(x);
 t.after(()=>{global.document=oldDoc;global.confirm=oldConfirm;global.open=oldOpen;});
 const data=group(),ingredient={id:data.rows[0].ingredient_id,name:'高麗菜',unit:'公斤',active:1},store={id:data.location_id,name:'測試店',active:1};
 const calls=[],deferred=[],notices=[],pane=node('main'),controller=new AbortController();let alive=true,refreshed=0;
 const api=async(url,opts)=>{
  if(url==='/api/data?entity=locations')return {mode:'native_d1',rows:[store]};
  if(url==='/api/data?entity=ingredients')return {mode:'native_d1',rows:[ingredient]};
  if(url.startsWith('/api/order-batch/suggestions'))return {mode:'native_d1',rows:[{location_id:store.id,ingredient_id:ingredient.id,supplier:'菜商'}],truncated:false};
  if(url.startsWith('/api/order-batch?'))return data;
  calls.push({url,opts});return new Promise((resolve,reject)=>deferred.push({resolve,reject}));
 };
 await (await ui).renderNativeOrderBatchWorkspace({pane,api,role,signal:controller.signal,live:()=>alive,token:'csrf',enabled,pricedReceiptEnabled,rows:data.rows,
  notice:(s,e)=>notices.push({s,e}),refresh:async()=>{refreshed++;},onAuthExpired:()=>{alive=false;}});
 const nodes=tag=>walk(pane).filter(n=>n.tag===tag),find=s=>nodes('button').find(n=>n.textContent?.includes(s));
 return {data,ingredient,store,calls,deferred,notices,pane,nodes,find,opened,controller,refreshed:()=>refreshed,stale:()=>{alive=false;}};
}
test('gate off renders no controls; only approved complete groups can produce LINE drafts',async t=>{
 const f=await fixture(t,false);assert.equal(f.pane.children.length,0);
 const {nativeLineDraft,validNativeGroup}=await ui,d=group();d.internal_cost=999;d.rows[0].price_cents=999;
 const msg=nativeLineDraft(d);assert(msg.includes('高麗菜：2 公斤'));assert(!msg.includes('999'));
 assert(validNativeGroup(d,d.number));d.states=['requested'];d.rows[0].status='requested';assert.throws(()=>nativeLineDraft(d),/NOT_APPROVED/);
 d.rows[0].number=d.number+'-002';assert.equal(validNativeGroup(d,d.number),false);
});
test('multi-item form uses scoped suggestions, exact receipt and no automatic retry',async t=>{
 const f=await fixture(t),[store,ingredient]=f.nodes('select'),[amount,supplier]=f.nodes('input');
 store.value=f.store.id;ingredient.value=f.ingredient.id;await store.handlers.change();assert.equal(supplier.value,'菜商');
 amount.value='2';const form=f.nodes('form')[0],p=form.handlers.submit({preventDefault(){}});
 assert.equal(f.calls.length,1);assert.equal(f.calls[0].url,'/api/order-batch/create');
 assert.deepEqual(JSON.parse(f.calls[0].opts.body).data,{location_id:f.store.id,items:[{ingredient_id:f.ingredient.id,qty:2,supplier:'菜商'}]});
 await form.handlers.submit({preventDefault(){}});assert.equal(f.calls.length,1);
 const key=f.calls[0].opts.headers['X-Idempotency-Key'];
 f.deferred[0].resolve({ok:true,result:{request_id:key,groups:[{number:f.data.number,supplier:'菜商',item_count:1,ids:[randomUUID()]}]}});
 await p;assert.equal(f.refreshed(),1);
});
test('explicit LINE share only, staff no manager actions, ambiguous response locks all writes',async t=>{
 const f=await fixture(t);await f.find('查看廠商單').handlers.click();
 assert(!f.find('整張驗收入庫'));assert(!f.find('取消整張單'));assert.equal(f.opened.length,0);
 f.find('開啟 LINE').handlers.click();assert.equal(f.opened.length,1);assert(f.opened[0][0].startsWith('https://line.me/R/share?text='));
 const mark=f.find('我已在 LINE'),p=mark.handlers.click();assert.equal(f.calls.length,1);
 f.deferred[0].reject(Error('private raw'));await p;await mark.handlers.click();assert.equal(f.calls.length,1);
 assert(f.notices.some(n=>n.s.includes('不要直接重送')));assert(!JSON.stringify(f.notices).includes('private raw'));
});
test('logout abort removes draft and stale click cannot share or write',async t=>{
 const f=await fixture(t,true,'manager');await f.find('查看廠商單').handlers.click();
 const area=f.nodes('textarea')[0],share=f.find('開啟 LINE'),receive=f.find('整張驗收入庫');
 assert(area.value.includes('菜商'));f.stale();f.controller.abort();assert.equal(area.value,'');
 share.handlers.click();await receive.handlers.click();assert.equal(f.opened.length,0);assert.equal(f.calls.length,0);
});

test('manager priced receipt sends exact optional prices with receipt proof; staff and disabled price gate have no price controls',async t=>{
 for(const [role,gate] of [['staff',true],['manager',false]])await t.test(role+gate,async sub=>{
  const f=await fixture(sub,true,role,gate);await f.find('查看廠商單').handlers.click();
  assert.equal(f.nodes('input').filter(x=>x.type==='date').length,0);
 });
 const f=await fixture(t,true,'manager',true);await f.find('查看廠商單').handlers.click();
 const nums=f.nodes('input').filter(x=>x.type==='number'),date=f.nodes('input').find(x=>x.type==='date');
 const amount=nums.at(-1);amount.value='12.34';date.value='2026-12-05';
 const p=f.find('整張驗收入庫').handlers.click();assert.equal(f.calls.length,1);
 const call=f.calls[0];assert.equal(call.url,'/api/order-batch/receive-priced');
 assert.deepEqual(JSON.parse(call.opts.body).data,{number:f.data.number,expected_status:'approved',
  prices:{[f.data.rows[0].id]:{unit_price_twd:'12.34',unit:'公斤',price_date:'2026-12-05'}}});
 f.deferred[0].resolve({ok:true,result:{request_id:call.opts.headers['X-Idempotency-Key'],number:f.data.number,status:'received',item_count:1,price_count:1}});
 await p;assert.equal(f.refreshed(),1);
});
test('blank price stays ordinary receipt; invalid nonblank price must not fall back to stock-only',async t=>{
 const f=await fixture(t,true,'manager',true);await f.find('查看廠商單').handlers.click();
 const amount=f.nodes('input').filter(x=>x.type==='number').at(-1),receive=f.find('整張驗收入庫');
 amount.value='1.234';await receive.handlers.click();assert.equal(f.calls.length,0);
 amount.value='';const p=receive.handlers.click();assert.equal(f.calls.length,1);
 assert.equal(f.calls[0].url,'/api/order-batch/change');
 assert.deepEqual(JSON.parse(f.calls[0].opts.body).data,{number:f.data.number,expected_status:'approved'});
 f.deferred[0].resolve({ok:true,result:{request_id:f.calls[0].opts.headers['X-Idempotency-Key'],number:f.data.number,status:'received',item_count:1}});
 await p;assert.equal(f.refreshed(),1);
});
