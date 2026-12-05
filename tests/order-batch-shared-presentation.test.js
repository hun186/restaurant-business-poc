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

test('create-form wording and ingredient label are shared, but precision and transport stay runtime-specific',()=>{
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation,f=p.createForm;
 assert(Object.isFrozen(f));assert.equal(f.maxLines,60);assert.equal(f.supplierMaxLength,120);
 assert.equal(f.title,'一次選品，自動依廠商分單');assert.equal(f.submit,'依供應商產生叫貨單');
 assert.deepEqual([f.store,f.ingredient,f.quantity,f.supplier],['門市','食材','叫貨數量','供應商']);
 assert.equal(p.ingredientLabel({name:'高麗菜',unit:'公斤'}),'高麗菜（公斤）');
 for(const dir of ['public','vercel-demo']){
  const source=read(dir+'/order-batch-ui.js');
  assert.match(source,/fields\.title/);assert.match(source,/fields\.submit/);assert.match(source,/presentation\.createLineHTML/);
  assert.match(p.createLineHTML([]),/min="0\.000001" step="any"/);assert.match(source,/\/api\/command/);
 }
 const native=read('vercel-demo/native-order-batch-workspace-ui.mjs');
 assert.match(native,/fields\.title/);assert.match(native,/fields\.submit/);assert.match(native,/presentation\.createLineDOM/);
 assert.match(native,/\/api\/order-batch\/create/);assert.match(native,/X-CSRF-Token/);assert.match(native,/X-Idempotency-Key/);
 assert.equal(f.min,undefined);assert.equal(f.step,undefined);assert.equal(f.api,undefined);
});

test('one field component renders matching controls in both adapters; external labels stay text',()=>{
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation,ingredient={id:'x" onclick="bad',name:'<img src=x onerror=bad>',unit:'公斤&'};
 const html=p.createLineHTML([ingredient]);
 assert.match(html,/class="batch-ingredient"/);assert.match(html,/class="batch-qty"/);assert.match(html,/class="batch-supplier"/);assert.match(html,/batch-remove/);
 assert.match(html,/&lt;img src=x onerror=bad&gt;（公斤&amp;）/);assert.match(html,/value="x&quot; onclick=&quot;bad"/);
 assert.doesNotMatch(html,/<img| value="x" onclick=/);
 const doc={createElement:tag=>({tag,children:[],value:'',append(...xs){this.children.push(...xs);}})};
 const line=p.createLineDOM(doc,[ingredient]);
 assert.deepEqual(Array.from(line.box.children,n=>n.tag),['label','label','label','button']);
 assert.deepEqual(Array.from(line.box.children.slice(0,3),n=>n.textContent),['食材','叫貨數量','供應商']);
 assert.equal(line.ingredient.children[1].value,ingredient.id);
 assert.equal(line.ingredient.children[1].textContent,'<img src=x onerror=bad>（公斤&）');
 assert.equal(line.amount.min,'0.001');assert.equal(line.amount.max,'1000000');assert.equal(line.amount.step,'0.001');
 assert.equal(line.supplier.maxLength,120);assert.equal(line.remove.type,'button');
 assert.equal(line.remove.textContent,'移除此列');
 assert.equal(line.ingredient.required,undefined,'Native authorization and validation are still enforced by its caller');
});
