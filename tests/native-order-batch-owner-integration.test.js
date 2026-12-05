'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const worker=import('../cloudflare/worker.mjs'),url='https://orders.example.workers.dev/api/native/status';
test('batch capability is default-off and requires native login, existing order gate, and explicit batch gate',async()=>{
 const env={CLOUD_AUTH_PHASE:'native-production',CLOUD_NATIVE_LOGIN_GATE:'operator-released',
  NATIVE_AUTH_SOURCE_PEPPER:'synthetic-order-batch-status-pepper-long-enough',CLOUD_NATIVE_ORDER_WRITE_GATE:'operator-released',
  CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:'operator-released',DB:{prepare(){throw Error('status must not read DB');},batch(){throw Error('status must not write DB');}}};
 const status=async e=>{const r=await (await worker).default.fetch(new Request(url),e);assert.equal(r.status,200);return r.json();};
 assert.equal((await status(env)).order_batch_write_enabled,true);
 assert.equal((await status(env)).order_batch_priced_receipt_enabled,false);
 assert.equal((await status({...env,CLOUD_NATIVE_PRICE_WRITE_GATE:'operator-released'})).order_batch_priced_receipt_enabled,true);
 assert.equal((await status({...env,CLOUD_NATIVE_PRICE_WRITE_GATE:'operator-released',CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:undefined})).order_batch_priced_receipt_enabled,false);
 for(const k of ['CLOUD_AUTH_PHASE','CLOUD_NATIVE_LOGIN_GATE','NATIVE_AUTH_SOURCE_PEPPER','CLOUD_NATIVE_ORDER_WRITE_GATE','CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE','DB'])
  assert.equal((await status({...env,[k]:undefined})).order_batch_write_enabled,false,k);
 assert.equal((await status({...env,CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:undefined})).order_write_enabled,true);
});
test('Native owner page refresh connects real workspace to current capability and abortable live session, never demo',()=>{
 const app=read('vercel-demo/owner-app.js'),css=read('vercel-demo/owner-app.css'),ui=read('vercel-demo/native-order-batch-workspace-ui.mjs');
 const part=app.slice(app.indexOf("if(view==='purchase_orders'){"),app.indexOf("if(view==='stocktakes')await stocktakeActions"));
 assert(part.includes("await orderActions(data.rows,marker)"));
 assert(part.includes("const status=await api('/api/native/status',{signal})"));
 assert(part.includes("status.order_batch_write_enabled===true"));
 assert(part.includes("liveAuth(epoch,token)&&!signal.aborted"));
 assert(part.includes("if(!live())return"));
 assert(part.includes("await renderNativeOrderBatchWorkspace({pane:$('content'),api,role,signal,live,token"));
 assert(part.includes('if(live()&&workspace)rendered?.setBatchOpen?.(workspace.open)'));
 assert(app.includes("el('button','查看廠商單／LINE')"));assert(app.includes("nativeBatchGroupNumber(entry.record?.number)"));
 assert(part.includes("enabled:true,pricedReceiptEnabled:status.order_batch_priced_receipt_enabled===true,rows:data.rows,notice:say,refresh,onAuthExpired:showLogin"));
 assert(app.includes("import {renderNativeOrderBatchWorkspace,nativeBatchGroupNumber} from './native-order-batch-workspace-ui.mjs'"));
 assert(ui.includes("https://line.me/R/share?text="));
 assert.doesNotMatch(ui,/mock\.js|localStorage|sessionStorage|\.innerHTML\s*=|\/api\/command/);
 assert(css.includes(".native-batch-line{display:grid"));
 assert(css.includes("@media(max-width:760px){.native-batch-line"));
});

test('batch toolbar and native modal presentation preserve data isolation and list pagination',()=>{
 const app=read('vercel-demo/owner-app.js'),css=read('vercel-demo/owner-app.css'),ui=read('vercel-demo/native-order-batch-workspace-ui.mjs');
 assert(ui.includes("presentation.nativeDialogDOM(document,title)"));assert(ui.includes('modal.dialog.showModal()'));assert(ui.includes('if(old.dialog.open)old.dialog.close()'));
 assert(ui.includes("modal.dialog.addEventListener('cancel'"));assert(ui.includes("pane.prepend(panel)"));
 assert(ui.includes("presentation.detailTableDOM(document,data,priced"));assert(ui.includes("for(const {amount,unit,date} of priceFields)"));
 assert(app.includes('wrapper.setBatchOpen'));assert(app.includes('pageNativeEntries(shown,page,pageSize)'));
 assert(css.includes('.native-batch-modal::backdrop'));assert(css.includes('.native-batch-table-wrap{overflow-x:auto'));
});
