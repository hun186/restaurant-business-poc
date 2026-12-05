'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('shared presentation asset is byte-identical and wired in all three runtimes',()=>{
 assert.equal(read('public/order-batch-presentation.js'),read('vercel-demo/order-batch-presentation.js'));
 for(const dir of ['public','vercel-demo']){
  const html=read(dir+'/index.html');assert(html.indexOf('/order-batch-presentation.js')>=0&&html.indexOf('/order-batch-presentation.js')<html.indexOf('/order-batch-ui.js'));
  assert.match(read(dir+'/order-batch-ui.js'),/presentation\.detailModel/);
 }
 assert.match(read('server.js'),/order-batch-presentation\.js/);
 assert.match(read('vercel-demo/native-order-batch-workspace-ui.mjs'),/presentation\.detailModel/);
});
test('common headings, status labels, rows and LINE text contain no private costs or extra fields',async()=>{
 const data={number:'POB-'+'A'.repeat(32),supplier:'菜商',location_name:'門市',states:['approved'],rows:[{id:'x',ingredient_name:'高麗菜',qty:2,unit:'公斤',status:'approved',price_cents:999,actor:'private'}]};
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation,m=p.detailModel(data,true);
 assert.deepEqual(Array.from(m.headers),['食材','數量','單位','狀態','此次進價（選填）']);
 assert.deepEqual(Array.from(m.rows[0].cells),['高麗菜','2','公斤','已核准']);
 assert.equal(p.detailModel(data,false).headers.length,4);
 assert.match(p.lineText(data),/高麗菜：2 公斤/);assert.doesNotMatch(p.lineText(data),/999|private/);
 data.supplier='菜商\n測試';assert.match(p.lineText(data),/^菜商 測試 您好/);
 const {nativeLineDraft}=await import('../vercel-demo/native-order-batch-workspace-ui.mjs');
 assert.throws(()=>nativeLineDraft(data),/NOT_APPROVED/,'presentation does not bypass Native validation');
 assert.doesNotMatch(read('public/order-batch-presentation.js'),/fetch\(|innerHTML|localStorage|sessionStorage/);
});
