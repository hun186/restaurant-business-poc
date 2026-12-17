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
  assert.match(source,/presentation\.createFormHTML/);assert.match(source,/fields\.submit/);assert.match(source,/presentation\.createLineHTML/);
  assert.match(p.createLineHTML([]),/min="0\.000001" step="any"/);assert.match(source,/\/api\/command/);
 }
 const native=read('vercel-demo/native-order-batch-workspace-ui.mjs');
 assert.match(native,/fields\.title/);assert.match(native,/presentation\.createFormDOM/);assert.match(native,/presentation\.createLineDOM/);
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

test('shared complete create form and receiving-price table preserve controls and escape untrusted values',()=>{
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation,doc={createElement:tag=>({tag,children:[],value:'',append(...xs){this.children.push(...xs);}})};
 const loc={id:'x" onclick="bad',name:'<img src=x>'};
 const html=p.createFormHTML([loc]),form=p.createFormDOM(doc,[loc]);
 for(const id of ['batch-form','batch-location','batch-lines','batch-add','batch-suggest','batch-submit'])assert(html.includes('id="'+id+'"'));
 assert.match(html,/data-close-batch/);assert.doesNotMatch(html,/<img| value="x" onclick=/);
 assert.deepEqual(Array.from(form.form.children,n=>n.tag),['label','div','div','div']);
 assert.equal(form.store.children[1].textContent,loc.name);assert.equal(form.store.children[1].value,loc.id);
 assert.equal(form.submit.type,'submit');assert.equal(form.cancel.type,'button');
 const data={states:['approved'],rows:[{id:loc.id,ingredient_name:loc.name,qty:2,unit:'公斤"&',status:'approved'}]};
 const table=p.detailTableHTML(data,true,'2026-12-05'),native=p.detailTableDOM(doc,data,true,'2026-12-05');
 assert.match(table,/data-batch-price="x&quot; onclick=&quot;bad"/);assert.match(table,/value="公斤&quot;&amp;"/);assert.doesNotMatch(table,/<img/);
 assert.equal(native.priceFields.length,1);assert.equal(native.priceFields[0].unit.value,data.rows[0].unit);
 assert.equal(native.priceFields[0].amount.max,'1000000000');assert.equal(native.priceFields[0].date.value,'2026-12-05');
 assert.equal(native.priceFields[0].row,data.rows[0]);
 assert.equal(p.detailTableDOM(doc,data,false,'2026-12-05').priceFields.length,0);
 assert.doesNotMatch(p.detailTableHTML(data,false,'2026-12-05'),/data-batch-price/);
 for(const dir of ['public','vercel-demo'])assert.match(read(dir+'/order-batch-ui.js'),/presentation\.detailTableHTML/);
 assert.match(read('vercel-demo/native-order-batch-workspace-ui.mjs'),/presentation\.detailTableDOM/);
});

test('all three pages load identical scoped dialog CSS after platform styles',()=>{
 const css=read('public/order-batch-shared.css');assert.equal(css,read('vercel-demo/order-batch-shared.css'));
 for(const [file,base] of [['public/index.html','/styles.css'],['vercel-demo/index.html','/styles.css'],['vercel-demo/owner-app.html','/owner-app.css']]){
  const html=read(file),idx=html.indexOf('/order-batch-shared.css');assert(idx>html.indexOf(base)&&html.indexOf(base)>=0);
 }
 assert.match(css,/\.order-batch-dialog \.batch-line,\.order-batch-dialog \.native-batch-line/);
 assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/\.order-batch-table-wrap\{max-width:100%;overflow-x:auto/);
 assert.match(read('server.js'),/order-batch-shared\.css/);
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation,doc={createElement:tag=>({tag,children:[],append(...xs){this.children.push(...xs);},setAttribute(k,v){this[k]=v;}})};
 assert.match(p.createFormHTML([]),/modal order-batch-dialog/);
 const shell=p.nativeDialogDOM(doc,'建立叫貨');assert.equal(shell.dialog.tag,'dialog');assert.match(shell.dialog.className,/order-batch-dialog/);
 assert.equal(shell.dialog['aria-label'],'建立叫貨');assert.equal(shell.message['aria-live'],'polite');
 assert.match(p.detailTableHTML({states:[],rows:[]},false,'2026-12-05'),/order-batch-table-wrap/);
});

test('supplier search is store-scoped, ingredient-ranked, deduplicated and keyword filtered',()=>{
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation,rows=[
  {location_id:'a',ingredient_id:'x',supplier:'統一食品',created_at:'2026-01-01'},
  {location_id:'a',ingredient_id:'y',supplier:'統一經銷',created_at:'2026-12-01'},
  {location_id:'a',ingredient_id:'x',supplier:'統一食品',created_at:'2026-06-01'},
  {location_id:'a',ingredient_id:'x',supplier:'ABC 商行',created_at:'2026-07-01'},
  {location_id:'b',ingredient_id:'x',supplier:'不可跨店'},
  {location_id:'a',ingredient_id:'x',supplier:'bad\nname'}];
 assert.deepEqual(Array.from(p.supplierChoices(rows,'a','x','統一')),['統一食品','統一經銷']);
 assert.deepEqual(Array.from(p.supplierChoices(rows,'a','x','ａｂｃ')),['ABC 商行']);
 assert.deepEqual(Array.from(p.supplierChoices(rows,'a','x','')),['ABC 商行','統一食品','統一經銷']);
 assert.deepEqual(Array.from(p.supplierChoices(rows,'','x','')),[]);
 assert.deepEqual(Array.from(p.supplierChoices(rows,'a','x','新廠商')),[]);
 assert.equal(p.supplierChoices(Array.from({length:60},(_,i)=>({location_id:'a',ingredient_id:'x',supplier:'商家'+i})),'a','x').length,40);
});
test('supplier dropdown selects explicitly, permits free text and closes stale choices',()=>{
 const ctx=vm.createContext({});vm.runInContext(read('public/order-batch-presentation.js'),ctx);
 const p=ctx.OrderBatchPresentation;
 function node(){return {children:[],attrs:{},handlers:{},value:'',isConnected:true,
  append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},
  setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},
  addEventListener(k,f){this.handlers[k]=f},insertAdjacentElement(_,el){this.panel=el},
  dispatchEvent(e){this.handlers[e.type]?.(e)}};}
 const input=node(),doc={createElement:node,defaultView:{Event:class{constructor(type){this.type=type}}}};
 const anchorClasses=new Set();input.parentElement={classList:{add:name=>anchorClasses.add(name)}};
 input.ownerDocument=doc;let live=true,store='a';
 const rows=[{location_id:'a',ingredient_id:'x',supplier:'統一食品'},
  {location_id:'a',ingredient_id:'y',supplier:'統一經銷'},{location_id:'b',ingredient_id:'x',supplier:'外店'}];
 const picker=p.attachSupplierSearch(input,()=>rows,()=>({location:store,ingredient:'x'}),()=>live);
 assert(anchorClasses.has('supplier-search-field'),'picker anchors only its own field');
 const key=(key,extra={})=>{let prevented=false;input.handlers.keydown({key,preventDefault(){prevented=true},stopPropagation(){},...extra});return prevented;};
 input.handlers.focus();assert.equal(input.panel.hidden,false);
 assert.deepEqual(input.panel.children[0].children.map(x=>x.textContent),['統一食品','統一經銷']);
 input.value='經銷';input.handlers.input();assert.equal(input.panel.children[0].children.length,1);
 assert.equal(key('Enter'),false);assert.equal(input.value,'經銷');
 assert.equal(key('ArrowDown'),true);assert.equal(key('Enter'),true);assert.equal(input.value,'統一經銷');assert.equal(input.panel.hidden,true);
 input.value='新供應商';input.handlers.input();assert.equal(key('Enter'),false);assert.equal(input.value,'新供應商');
 assert.equal(key('Enter',{isComposing:true}),false);
 input.handlers.focus();input.panel.children[0].children[0].handlers.click();assert.equal(input.value,'統一食品');
 input.handlers.focus();const stale=input.panel.children[0].children[1];live=false;stale.handlers.click();assert.equal(input.value,'統一食品');
 picker.close();assert.equal(input.panel.hidden,true);live=true;store='b';input.handlers.focus();
 assert.deepEqual(input.panel.children[0].children.map(x=>x.textContent),['外店']);
 stale.handlers.click();assert.equal(input.value,'統一食品');
 assert.equal(key('Escape'),true);assert.equal(input.panel.hidden,true);
 input.handlers.focus();key('ArrowDown');store='a';key('Enter');assert.equal(input.value,'統一食品');assert.equal(input.panel.hidden,true);
});

test('supplier dropdown is anchored below the field outside flex and grid flow',()=>{
 const css=read('public/order-batch-shared.css');
 assert.equal(css,read('vercel-demo/order-batch-shared.css'));
 assert.match(css,/label\.supplier-search-field\{position:relative\}/);
 const floating=css.match(/\.supplier-search-field>\.supplier-search-panel\{([^}]+)\}/)?.[1]||'';
 assert.match(floating,/position:absolute/);
 assert.match(floating,/inset-inline:0/);
 assert.match(floating,/top:calc\(100% \+ 4px\)/);
 assert.match(floating,/z-index:20/);
 assert.match(css,/\.supplier-search-panel\[hidden\]\{display:none!important\}/);
 assert.match(css,/\.supplier-search-list\{max-height:220px;overflow:auto/);
});
