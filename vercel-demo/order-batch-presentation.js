'use strict';
// Shared presentation contract, not an authorization or transport layer.
// Native must validate the complete approved group before permitting LINE actions.
// Fixed-tag HTML and DOM adapters escape text; no network, storage or business writes.
(function(root){
 const plain=v=>String(v??'').replace(/[\r\n\t]+/g,' ').trim();
 const states=Object.freeze({requested:'待主管核准',approved:'已核准，待人工發送',received:'已驗收入庫',cancelled:'已取消',mixed:'明細狀態不一致'});
 const rowStates=Object.freeze({requested:'待核准',approved:'已核准',received:'已入庫',cancelled:'已取消'});
 const status=(map,key)=>Object.hasOwn(map,key)?map[key]:plain(key);
 const lineText=data=>[plain(data.supplier)+' 您好，今日叫貨如下：','單號：'+plain(data.number),'門市：'+plain(data.location_name),'',
  ...data.rows.map((r,i)=>(i+1)+'. '+plain(r.ingredient_name)+'：'+plain(r.qty)+' '+plain(r.unit)),
  '','麻煩確認品項與數量，謝謝！','請確認後依約定時段送貨。'].join('\n');
 function detailModel(data,priced=false){
  const state=data.states.length===1?data.states[0]:'mixed';
  return {state,status:status(states,state),headers:['食材','數量','單位','狀態',...(priced===true?['此次進價（選填）']:[])],
   rows:data.rows.map(r=>({id:r.id,unit:r.unit,cells:[String(r.ingredient_name??''),String(r.qty??''),String(r.unit??''),status(rowStates,r.status)]}))};
 }
 // Shared wording/field order only; quantities, permissions and validation
 // remain explicit in each caller's existing backend-specific contract.
 const createForm=Object.freeze({
  title:'一次選品，自動依廠商分單',
  hint:'供應商建議來自各門市近期有效進價紀錄，可能不是目前的合約廠商；請在送單前確認。',
  store:'門市',ingredient:'食材',quantity:'叫貨數量',supplier:'供應商',
  chooseStore:'選擇門市',chooseIngredient:'選擇食材',quantityPlaceholder:'數量',supplierPlaceholder:'請指定供應商',
  add:'＋ 加入食材',suggest:'依安全庫存填入補貨建議',remove:'移除此列',cancel:'取消',
  submit:'依供應商產生叫貨單',submitting:'叫貨單建立中…',maxLines:60,supplierMaxLength:120
 });
 const ingredientLabel=r=>String(r.name??'')+'（'+String(r.unit??'')+'）';
 // One actual field component with two presentation adapters. Only fixed tags
 // and property names below are emitted; no caller-provided markup or handlers.
 // Quantity policy remains chosen by the runtime, never by a response payload.
 function renderCreateLine(ingredients,native,make){
  const f=createForm;
  const ingredient=make('select',{className:'batch-ingredient',...(native?{}:{required:true})},'',
   [make('option',{value:''},f.chooseIngredient),...ingredients.map(i=>make('option',{value:String(i.id)},ingredientLabel(i)))]);
  const amount=make('input',{className:'batch-qty',type:'number',
   ...(native?{min:'0.001',max:'1000000',step:'0.001',inputMode:'decimal'}:{min:'0.000001',step:'any',required:true}),
   placeholder:f.quantityPlaceholder});
  const supplier=make('input',{className:'batch-supplier',type:'text',maxLength:f.supplierMaxLength,
   ...(native?{}:{required:true}),placeholder:f.supplierPlaceholder});
  const remove=make('button',{type:'button',className:native?'native-batch-secondary':'btn ghost batch-remove'},f.remove);
  const children=[make('label',{},f.ingredient,[ingredient]),make('label',{},f.quantity,[amount]),make('label',{},f.supplier,[supplier]),remove];
  return {children,ingredient,amount,supplier,remove};
 }
 const escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const names=Object.freeze({className:'class',maxLength:'maxlength',inputMode:'inputmode'});
 const htmlMake=(tag,props,text='',children=[])=>{
  const attrs=Object.entries(props).map(([k,v])=>v===true?' '+(names[k]||k):' '+(names[k]||k)+'="'+escapeText(v)+'"').join('');
  return '<'+tag+attrs+'>'+(tag==='input'?'':escapeText(text)+children.join('')+'</'+tag+'>');
 };
 const domMake=doc=>(tag,props,text='',children=[])=>{
  const node=doc.createElement(tag);Object.assign(node,props);
  if(text!=='')node.textContent=text;
  if(children.length)node.append(...children);
  return node;
 };
 function createLineHTML(ingredients){return renderCreateLine(ingredients,false,htmlMake).children.join('');}
 function createLineDOM(doc,ingredients){
  const make=domMake(doc),line=renderCreateLine(ingredients,true,make);
  const box=make('div',{className:'native-batch-line'},'',line.children);
  return {box,ingredient:line.ingredient,amount:line.amount,supplier:line.supplier,remove:line.remove};
 }
 // Form layout and fixed controls are shared; callers own the dialog lifecycle.
 function renderCreateForm(locations,native,make){
  const f=createForm;
  const store=make('select',native?{}:{id:'batch-location',required:true},'',
   [...(native?[make('option',{value:''},f.chooseStore)]:[]),...locations.map(l=>make('option',{value:String(l.id)},String(l.name??'')))]);
  const linePane=make('div',native?{className:'native-batch-lines'}:{id:'batch-lines'});
  const add=make('button',{type:'button',className:native?'native-batch-secondary':'btn ghost',...(native?{}:{id:'batch-add'})},f.add);
  const suggest=make('button',{type:'button',className:native?'native-batch-secondary':'btn ghost',...(native?{}:{id:'batch-suggest'})},f.suggest);
  const cancel=make('button',{type:'button',className:native?'native-batch-secondary':'btn',...(native?{}:{'data-close-batch':true})},f.cancel);
  const submit=make('button',{type:'submit',className:native?'native-batch-primary':'btn primary',...(native?{}:{id:'batch-submit'})},f.submit);
  const tools=make('div',{className:native?'native-batch-actions':'form-actions'},'',[add,suggest]);
  const actions=make('div',{className:native?'native-batch-actions native-batch-footer':'form-actions'},'',[cancel,submit]);
  const form=make('form',native?{}:{id:'batch-form'},'',[make('label',{},f.store,[store]),linePane,tools,actions]);
  const hint=make('p',{},f.hint+' 每批最多 '+f.maxLines+' 項。');
  return {form,store,linePane,add,suggest,cancel,submit,hint};
 }
 function createFormHTML(locations){
  const c=renderCreateForm(locations,false,htmlMake);
  return htmlMake('div',{className:'modal order-batch-dialog',role:'dialog','aria-modal':'true','aria-label':'建立多品項叫貨'},'',[htmlMake('h2',{},createForm.title),c.hint,c.form]);
 }
 function createFormDOM(doc,locations){return renderCreateForm(locations,true,domMake(doc));}
 // Same table and optional receiving-price controls in both adapters.
 // Capability and approved-state decisions MUST precede calling the renderer.
 function renderDetailTable(data,priced,native,today,make){
  const model=detailModel(data,priced),priceFields=[];
  const head=make('thead',{},'',[make('tr',{},'',model.headers.map(h=>make('th',{scope:'col'},h)))]);
  const body=make('tbody',{},'',model.rows.map((r,i)=>{
   const cells=r.cells.map(v=>make('td',{},v));
   if(priced===true){
    const amount=make('input',{type:'number',min:'0.01',step:'0.01',inputMode:'decimal',
     ...(native?{max:'1000000000'}:{'data-batch-price':String(r.id)}),placeholder:'不填則不新增歷史進價'});
    const unit=make('input',{type:'text',maxLength:20,value:String(r.unit??''),...(native?{}:{'data-batch-unit':String(r.id),required:true})});
    const date=make('input',{type:'date',value:today,...(native?{}:{'data-batch-date':String(r.id)})});
    cells.push(make('td',native?{className:'native-batch-price-cell'}:{},'',
     [make('label',{},'單價（元）',[amount]),make('label',{},'計價單位',[unit]),make('label',{},'生效日期',[date])]));
    priceFields.push({row:data.rows[i],amount,unit,date});
   }
   return make('tr',{},'',cells);
  }));
  return {table:make('table',{},'',[head,body]),priceFields};
 }
 function detailTableHTML(data,priced,today){return htmlMake('div',{className:'order-batch-table-wrap'},'',[renderDetailTable(data,priced,false,today,htmlMake).table]);}
 function detailTableDOM(doc,data,priced,today){
  const make=domMake(doc),r=renderDetailTable(data,priced,true,today,make);
  return {frame:make('div',{className:'native-batch-table-wrap order-batch-table-wrap'},'',[r.table]),priceFields:r.priceFields};
 }
 // Common dialog shell / visible status area; lifecycle remains with the
 // runtime's existing modal root or native dialog/session controller.
 function nativeDialogDOM(doc,title){
  const make=domMake(doc),dialog=make('dialog',{className:'native-batch-modal order-batch-dialog'}),heading=make('h2',{},title);
  const message=make('p',{className:'native-batch-message'}),body=make('div',{className:'native-batch-modal-body'});
  dialog.setAttribute('aria-label',title);message.setAttribute('role','status');message.setAttribute('aria-live','polite');
  dialog.append(heading,message,body);return {dialog,message,body};
 }

 // Only already-authorized history from the selected store; no network or storage.
 function supplierChoices(rows,location,ingredient,keyword=''){
  if(!location||!Array.isArray(rows))return [];
  const q=String(keyword).normalize('NFKC').toLowerCase().trim();
  const candidates=rows.filter(r=>r?.location_id===location&&typeof r.supplier==='string'&&
   r.supplier.trim()&&r.supplier.trim().length<=120&&!/[\x00-\x1f\x7f]/.test(r.supplier))
   .map((r,index)=>({name:r.supplier.trim(),same:r.ingredient_id===ingredient,
    date:String(r.price_date||r.created_at||''),index}));
  candidates.sort((a,b)=>Number(b.same)-Number(a.same)||b.date.localeCompare(a.date)||a.index-b.index);
  return [...new Set(candidates.map(r=>r.name))].filter(s=>s.normalize('NFKC').toLowerCase().includes(q)).slice(0,40);
 }
 let supplierSerial=0;
 function attachSupplierSearch(input,source,scope,alive=()=>true){
  if(!input||typeof input.insertAdjacentElement!=='function'||typeof input.setAttribute!=='function')return;
  const doc=input.ownerDocument,panel=doc.createElement('div'),list=doc.createElement('div'),hint=doc.createElement('small');
  panel.className='supplier-search-panel';panel.hidden=true;
  // The label is the anchor; opening the picker must not resize its flex/grid row.
  input.parentElement?.classList?.add('supplier-search-field');
  list.id='supplier-options-'+(++supplierSerial);list.className='supplier-search-list';
  list.setAttribute('role','listbox');list.setAttribute('aria-label','歷史供應商');
  hint.className='supplier-search-hint';panel.append(list,hint);input.insertAdjacentElement('afterend',panel);
  input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
  input.setAttribute('aria-controls',list.id);input.setAttribute('aria-expanded','false');
  input.setAttribute('autocomplete','off');input.placeholder='輸入供應商名稱或關鍵字';
  let matches=[],cursor=-1,opened=false,generation=0,renderedScope=null;
  const allowed=()=>alive()&&input.isConnected&&!input.disabled;
  const close=()=>{generation++;opened=false;matches=[];cursor=-1;renderedScope=null;panel.hidden=true;list.replaceChildren();
   hint.textContent='';input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');};
  const choose=i=>{const now=scope();if(!allowed()||!opened||!matches[i]||!renderedScope||now.location!==renderedScope.location||now.ingredient!==renderedScope.ingredient){close();return;}
   input.value=matches[i];close();input.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}));close();};
  const highlight=()=>{for(let i=0;i<list.children.length;i++){
   list.children[i].setAttribute('aria-selected',String(i===cursor));
   if(i===cursor){input.setAttribute('aria-activedescendant',list.children[i].id);
    list.children[i].scrollIntoView?.({block:'nearest'});}
  }};
  const render=(all=false)=>{if(!allowed()){close();return;}
   const s=scope(),ticket=++generation;renderedScope={location:s.location,ingredient:s.ingredient};matches=supplierChoices(source(),s.location,s.ingredient,all?'':input.value);
   list.replaceChildren();cursor=-1;input.removeAttribute('aria-activedescendant');
   matches.forEach((name,i)=>{const option=doc.createElement('div');
    option.id=list.id+'-'+i;option.className='supplier-search-option';option.textContent=name;
    option.setAttribute('role','option');option.setAttribute('aria-selected','false');
    option.addEventListener('pointerdown',e=>e.preventDefault());
    option.addEventListener('mousedown',e=>e.preventDefault());
    option.addEventListener('click',()=>{const now=scope();if(ticket===generation&&now.location===s.location&&now.ingredient===s.ingredient)choose(i);});list.append(option);});
   hint.textContent=!s.location?'請先選擇門市':matches.length?
    '選取歷史名稱，或自行輸入新供應商（最多顯示 40 家）':'沒有相符歷史名稱，可直接輸入新供應商';
   opened=true;panel.hidden=false;input.setAttribute('aria-expanded','true');};
  input.addEventListener('focus',()=>render(true));
  input.addEventListener('click',()=>{if(!opened)render(true);});
  input.addEventListener('input',()=>render(false));
  input.addEventListener('blur',close);
  input.addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229)return;
   if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();close();return;}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    if(!opened)render(true);if(!matches.length)return;e.preventDefault();
    cursor=e.key==='ArrowDown'?Math.min(cursor+1,matches.length-1):Math.max(cursor-1,0);highlight();
   }else if(e.key==='Enter'&&opened&&cursor>=0){e.preventDefault();choose(cursor);}
  });
  return {close};
 }

 root.OrderBatchPresentation=Object.freeze({supplierChoices,attachSupplierSearch,lineText,detailModel,createForm,ingredientLabel,createLineHTML,createLineDOM,createFormHTML,createFormDOM,detailTableHTML,detailTableDOM,nativeDialogDOM});
})(globalThis);
