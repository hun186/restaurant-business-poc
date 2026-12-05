// Native-only supplier-order workspace; no demo API or automatic LINE send.
// Caller supplies a live authenticated page and confirmed server capability.
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const GROUP=/^POB-[A-F0-9]{32}$/;
const id=x=>typeof x==='string'&&UUID.test(x);
const txt=(x,max)=>typeof x==='string'&&x.length<=max&&!!x.trim()&&!/[\x00-\x1f\x7f]/.test(x);
const qty=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0.001&&x<=1000000&&Math.abs(x*1000-Math.round(x*1000))<1e-7;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const label=(s,n)=>{const l=el('label',s);l.append(n);return l;};
const button=(s,fn)=>{const b=el('button',s);b.type='button';b.addEventListener('click',fn);return b;};
const select=(items,placeholder,format)=>{const s=el('select'),p=el('option',placeholder);p.value='';s.append(p);for(const x of items){const o=el('option',format(x));o.value=x.id;s.append(o);}return s;};
const input=(type)=>{const n=el('input');n.type=type;return n;};
export const nativeBatchGroupNumber=n=>typeof n==='string'&&/^(POB-[A-F0-9]{32})-\d{3}$/.exec(n)?.[1];
const states=new Set(['requested','approved','received','cancelled']);
export function validNativeGroup(data,number){
 return data?.mode==='native_d1'&&GROUP.test(number)&&data.number===number&&id(data.location_id)&&
  txt(data.supplier,120)&&txt(data.location_name,150)&&Array.isArray(data.states)&&data.states.length===1&&states.has(data.states[0])&&
  Array.isArray(data.rows)&&data.rows.length>=1&&data.rows.length<=60&&
  new Set(data.rows.map(r=>r?.ingredient_id)).size===data.rows.length&&new Set(data.rows.map(r=>r?.id)).size===data.rows.length&&
  data.rows.every((r,i)=>id(r?.id)&&id(r.ingredient_id)&&r.number===number+'-'+String(i+1).padStart(3,'0')&&
   txt(r.ingredient_name,150)&&txt(r.unit,80)&&qty(r.qty)&&r.status===data.states[0])&&
  (data.line_manual_confirmation===null||(txt(data.line_manual_confirmation?.at,80)&&txt(data.line_manual_confirmation?.actor_name,150)));
}
export function nativeLineDraft(data){
 if(!validNativeGroup(data,data?.number)||data.states[0]!=='approved')throw Error('E_LINE_NOT_APPROVED');
 return [data.supplier+' 您好，今日叫貨如下：','單號：'+data.number,'門市：'+data.location_name,'',
  ...data.rows.map((r,i)=>(i+1)+'. '+r.ingredient_name+'：'+r.qty+' '+r.unit),'','麻煩確認品項與數量，謝謝！','請確認後依約定時段送貨。'].join('\n');
}
export function validBatchCreateReceipt(answer,key,items){
 const r=answer?.result;if(answer?.ok!==true||r?.request_id!==key||!Array.isArray(r.groups)||r.groups.length<1||r.groups.length>items.length)return false;
 const expected=new Map();for(const x of items)expected.set(x.supplier,(expected.get(x.supplier)||0)+1);
 const ids=new Set(),numbers=new Set();
 for(const g of r.groups){
  if(!GROUP.test(g?.number||'')||numbers.has(g.number)||!expected.has(g.supplier)||
   g.item_count!==expected.get(g.supplier)||!Array.isArray(g.ids)||g.ids.length!==g.item_count)return false;
  numbers.add(g.number);expected.delete(g.supplier);
  for(const i of g.ids){if(!id(i)||ids.has(i))return false;ids.add(i);}
 }
 return !expected.size&&ids.size===items.length;
}
export async function renderNativeOrderBatchWorkspace({pane,api,role,signal,live,token,enabled,pricedReceiptEnabled=false,rows,notice,refresh,onAuthExpired}){
 const current=()=>live()&&!signal?.aborted;
 if(!current()||enabled!==true||!['owner','manager','staff'].includes(role)||typeof token!=='string'||!token)return;
 const panel=el('section');panel.className='native-order-batch-workspace native-data-toolbar';
 let locked=false,pending=false,viewTicket=0,suggestTicket=0,stockTicket=0;
 const controls=[],privateInputs=[],lines=[],detailControls=[],detailInputs=[],dismissControls=[];
 let activeDialog=null;
 const report=(s,e=false)=>{if(!current())return;notice(s,e);if(activeDialog){activeDialog.message.textContent=s;activeDialog.message.className='native-batch-message'+(e?' error':'');}};
 const makeDialog=(title)=>{const dialog=el('dialog'),heading=el('h2',title),message=el('p'),body=el('div');
  dialog.className='native-batch-modal';dialog.setAttribute('aria-label',title);message.className='native-batch-message';message.setAttribute('role','status');message.setAttribute('aria-live','polite');body.className='native-batch-modal-body';
  dialog.append(heading,message,body);return {dialog,message,body};};
 const createModal=makeDialog('一次選品，自動依廠商分單'),detailModal=makeDialog('廠商叫貨單預覽');
 const detach=(arr,n)=>{const i=arr.indexOf(n);if(i>=0)arr.splice(i,1);};
 const trackDetail=(n,privateField=false)=>{controls.push(n);detailControls.push(n);if(privateField){privateInputs.push(n);detailInputs.push(n);}return n;};
 const clearDetail=()=>{for(const n of detailInputs){n.value='';detach(privateInputs,n);}for(const n of detailControls){n.disabled=true;detach(controls,n);}detailInputs.length=0;detailControls.length=0;if(detailModal.dismiss){detailModal.dismiss.disabled=true;detach(dismissControls,detailModal.dismiss);detailModal.dismiss=null;}detailModal.body.replaceChildren();};
 const closeActive=(force=false)=>{if(!activeDialog||(!force&&pending))return false;const old=activeDialog;activeDialog=null;viewTicket++;suggestTicket++;stockTicket++;
  if(old===detailModal)clearDetail();else resetCreate();old.message.textContent='';if(old.dialog.open)old.dialog.close();return true;};
 const show=(modal)=>{if(!alive()||activeDialog||typeof modal.dialog.showModal!=='function')return false;
  activeDialog=modal;try{modal.dialog.showModal();return true;}catch{activeDialog=null;report('無法開啟操作視窗，請重新整理。',true);return false;}};
 for(const modal of [createModal,detailModal])modal.dialog.addEventListener('cancel',e=>{e.preventDefault();if(activeDialog===modal)closeActive();});
 const disable=()=>{controls.forEach(n=>{n.disabled=pending||locked;});dismissControls.forEach(n=>{n.disabled=pending;});};
 const alive=()=>current()&&!locked&&!pending;
 const failure=e=>{if(!current())return;if(e?.status===401)onAuthExpired('工作階段已失效，請重新登入。');
  else report('無法確認叫貨資料，請重新整理。',true);};
 const scrub=()=>{for(const n of privateInputs)n.value='';};
 signal?.addEventListener('abort',()=>{locked=true;viewTicket++;suggestTicket++;stockTicket++;scrub();disable();closeActive(true);panel.replaceChildren();},{once:true});
 const run=async(url,action,data,validate,question)=>{
  if(!alive()||!globalThis.confirm(question)||!alive())return;
  const key=crypto.randomUUID();pending=true;disable();viewTicket++;suggestTicket++;stockTicket++;
  try{
   const answer=await api(url,{method:'POST',signal,referrerPolicy:'same-origin',headers:{
    Accept:'application/json','Content-Type':'application/json','X-CSRF-Token':token,'X-Idempotency-Key':key},
    body:JSON.stringify({action,data})});
   if(!current())return;
   if(!validate(answer,key))throw Error('E_UNCONFIRMED');
   locked=true;report('叫貨操作已完成。');closeActive(true);await refresh();
  }catch(e){if(!current())return;locked=true;
   if(e?.status===401)onAuthExpired('工作階段已失效，請重新登入。');
   else report('未確認叫貨操作結果，請先核對單據，不要直接重送。',true);
  }finally{pending=false;disable();}
 };
 const detailPane=detailModal.body,form=el('form'),linePane=el('div');
 detailPane.className='native-batch-detail';linePane.className='native-batch-lines';
 let storeRows,ingRows;
 try{
  const [stores,ingredients]=await Promise.all([api('/api/data?entity=locations',{signal}),api('/api/data?entity=ingredients',{signal})]);
  if(!current())return;
  if(stores?.mode!=='native_d1'||ingredients?.mode!=='native_d1'||!Array.isArray(stores.rows)||!Array.isArray(ingredients.rows)||
   stores.rows.length>500||ingredients.rows.length>500)throw Error('E_CATALOG');
  storeRows=stores.rows.filter(r=>r?.active===1&&id(r.id)&&txt(r.name,150));
  ingRows=ingredients.rows.filter(r=>r?.active===1&&id(r.id)&&txt(r.name,150)&&txt(r.unit,80));
 }catch(e){failure(e);return;}
 if(!current())return;
 const store=select(storeRows,'選擇門市',r=>r.name);
 const stockById=new Map(ingRows.map(r=>[r.id,r]));
 let catalog=new Map(),catalogStore='';
 const fill=line=>{if(catalogStore!==store.value)return;const recommended=catalog.get(line.ingredient.value)||'';
  if(!line.edited||!line.supplier.value){line.supplier.value=recommended;line.edited=false;}
  line.supplier.title=recommended?'歷史供應商建議：'+recommended:'請手動確認供應商';};
 const reload=async()=>{
  const location=store.value,ticket=++suggestTicket;catalog=new Map();catalogStore='';
  if(!id(location))return;
  try{const r=await api('/api/order-batch/suggestions?location_id='+encodeURIComponent(location),{signal});
   if(!alive()||activeDialog!==createModal||ticket!==suggestTicket||store.value!==location)return;
   if(r?.mode!=='native_d1'||!Array.isArray(r.rows)||r.rows.length>500||typeof r.truncated!=='boolean'||
    !r.rows.every(x=>id(x.ingredient_id)&&x.location_id===location&&txt(x.supplier,120)))throw Error('E_SUGGESTIONS');
   catalog=new Map(r.rows.map(x=>[x.ingredient_id,x.supplier]));catalogStore=location;
   lines.forEach(fill);if(r.truncated)report('供應商建議最多 500 筆，未顯示者請手動輸入。');
  }catch(e){if(alive()&&ticket===suggestTicket)failure(e);}
 };
 const add=()=>{
  if(!alive()||activeDialog!==createModal||lines.length>=60)return null;
  const box=el('div'),ingredient=select(ingRows,'選擇食材',r=>r.name+'（'+r.unit+'）'),amount=input('number'),supplier=input('text');
  amount.min='0.001';amount.max='1000000';amount.step='0.001';supplier.maxLength=120;
  box.className='native-batch-line';
  const line={box,ingredient,amount,supplier,edited:false};
  amount.placeholder='數量';supplier.placeholder='請指定供應商';amount.inputMode='decimal';
  const remove=button('移除此列',()=>{if(!alive()||activeDialog!==createModal)return;const i=lines.indexOf(line);if(i>=0)lines.splice(i,1);
   for(const n of [ingredient,amount,supplier,remove]){n.value='';const j=controls.indexOf(n);if(j>=0)controls.splice(j,1);const k=privateInputs.indexOf(n);if(k>=0)privateInputs.splice(k,1);}box.remove();});
  line.remove=remove;remove.className='native-batch-secondary';controls.push(ingredient,amount,supplier,remove);privateInputs.push(ingredient,amount,supplier);
  supplier.addEventListener('input',()=>{if(alive()&&activeDialog===createModal)line.edited=true;});
  ingredient.addEventListener('change',()=>{if(!alive()||activeDialog!==createModal)return;line.edited=false;supplier.value='';fill(line);});
  box.append(label('食材',ingredient),label('叫貨數量',amount),label('供應商',supplier),remove);linePane.append(box);lines.push(line);return line;
 };
 store.addEventListener('change',()=>{if(!alive()||activeDialog!==createModal)return;stockTicket++;
  for(const l of lines){l.edited=false;l.supplier.value='';}return reload();});
 const addButton=button('＋ 加入食材',()=>add());
 const suggest=button('依安全庫存填入補貨建議',async()=>{
  const location=store.value,ticket=++stockTicket;if(!alive()||activeDialog!==createModal||!id(location))return;
  try{const data=await api('/api/data?entity=stock',{signal});
   if(!alive()||activeDialog!==createModal||ticket!==stockTicket||location!==store.value)return;
   if(data?.mode!=='native_d1'||!Array.isArray(data.rows)||data.rows.length>500)throw Error('E_STOCK');
   let count=0;
   for(const r of data.rows){if(r.location_id!==location||!stockById.has(r.ingredient_id)||lines.some(l=>l.ingredient.value===r.ingredient_id))continue;
    if(typeof r.min_stock!=='number'||typeof r.on_hand!=='number'||!Number.isFinite(r.min_stock)||!Number.isFinite(r.on_hand))continue;
    const missing=Math.round((r.min_stock-r.on_hand)*1000)/1000;if(!qty(missing))continue;
    const l=lines.find(l=>!l.ingredient.value)||add();if(!l)break;
    l.ingredient.value=r.ingredient_id;l.amount.value=String(missing);fill(l);count++;
   }
   report('已填入 '+count+' 項可見庫存缺口（清單最多 500 筆，非完整盤點）；請確認數量及供應商。');
  }catch(e){if(alive()&&ticket===stockTicket)failure(e);}
 });
 const submit=el('button','依供應商產生叫貨單');submit.type='submit';
 controls.push(store,addButton,suggest,submit);
 const formTools=el('div'),formActions=el('div');formTools.className='native-batch-actions';formActions.className='native-batch-actions native-batch-footer';
 const cancelCreate=button('取消',()=>{if(activeDialog===createModal)closeActive();});cancelCreate.className='native-batch-secondary';
 addButton.className='native-batch-secondary';suggest.className='native-batch-secondary';submit.className='native-batch-primary';dismissControls.push(cancelCreate);
 formTools.append(addButton,suggest);formActions.append(cancelCreate,submit);form.append(label('門市',store),linePane,formTools,formActions);
 form.addEventListener('submit',e=>{e.preventDefault();if(!alive()||activeDialog!==createModal)return;
  const items=lines.map(l=>({ingredient_id:l.ingredient.value,qty:Number(l.amount.value),supplier:l.supplier.value.trim()}));
  if(!storeRows.some(r=>r.id===store.value)||items.length<1||items.length>60||new Set(items.map(x=>x.ingredient_id)).size!==items.length||
   !items.every(x=>stockById.has(x.ingredient_id)&&qty(x.qty)&&txt(x.supplier,120))){
   report('請選擇門市、不同食材、有效數量及供應商。',true);return;}
  return run('/api/order-batch/create','order.batch-create',{location_id:store.value,items},
   (a,k)=>validBatchCreateReceipt(a,k,items),'確定依供應商建立 '+items.length+' 個品項的叫貨單？');
 });
 createModal.body.append(el('p','供應商為歷史建議，請人工確認；每批最多 60 項。'),form);
 function resetCreate(){for(const l of lines){for(const n of [l.ingredient,l.amount,l.supplier,l.remove]){n.value='';n.disabled=true;detach(controls,n);detach(privateInputs,n);}}lines.length=0;linePane.replaceChildren();store.value='';catalog=new Map();catalogStore='';}
 const start=button('＋ 多品項叫貨／依供應商分單',async()=>{if(!show(createModal))return;resetCreate();add();if(storeRows.length===1){store.value=storeRows[0].id;await reload();}});start.className='native-batch-primary';controls.push(start);
 const open=async number=>{
  if(!alive()||!GROUP.test(number)||!show(detailModal))return;
  const ticket=++viewTicket;clearDetail();detailPane.append(el('p','正在讀取完整廠商單…'));
  const close=button('關閉',()=>{if(activeDialog===detailModal&&detailModal.dismiss===close)closeActive();});close.className='native-batch-secondary';detailPane.append(close);detailModal.dismiss=close;dismissControls.push(close);
  try{
   const data=await api('/api/order-batch?number='+encodeURIComponent(number),{signal});
   if(!alive()||activeDialog!==detailModal||ticket!==viewTicket)return;
   if(!validNativeGroup(data,number))throw Error('E_GROUP');
   const state=data.states[0],manager=role==='manager'||role==='owner';
   const owns=()=>alive()&&activeDialog===detailModal&&ticket===viewTicket;
   detailPane.replaceChildren();
   detailPane.append(el('h4',data.number+' · '+data.supplier+' · '+data.location_name),
    el('p',({requested:'待主管核准',approved:'已核准',received:'已驗收入庫',cancelled:'已取消'})[state]));
   const frame=el('div'),table=el('table'),head=el('thead'),header=el('tr'),body=el('tbody'),priceRows=new Map();frame.className='native-batch-table-wrap';
   for(const title of ['食材','數量','單位','狀態',...(manager&&state==='approved'&&pricedReceiptEnabled===true?['此次進價（選填）']:[])]){const th=el('th',title);th.scope='col';header.append(th);}head.append(header);
   for(const r of data.rows){const tr=el('tr');for(const value of [r.ingredient_name,String(r.qty),r.unit,({requested:'待核准',approved:'已核准',received:'已入庫',cancelled:'已取消'})[state]])tr.append(el('td',value));
    if(manager&&state==='approved'&&pricedReceiptEnabled===true){const cell=el('td');cell.className='native-batch-price-cell';tr.append(cell);priceRows.set(r.id,cell);}body.append(tr);}
   table.append(head,body);frame.append(table);detailPane.append(frame);
   const actions=el('div');actions.className='native-batch-actions native-batch-footer';
   const sent=data.line_manual_confirmation;
   detailPane.append(el('p',sent?'人工確認送出：'+sent.at+' · '+sent.actor_name:'尚無人工送出確認'));
   const action=(cmd,text,target,question)=>{
    const b=button(text,()=>{if(!owns())return;return run('/api/order-batch/change',cmd,{number,expected_status:state},
     (a,k)=>a?.ok===true&&a.result?.request_id===k&&a.result?.number===number&&a.result?.status===target&&
       a.result?.item_count===data.rows.length&&(cmd!=='order.batch-mark-sent'||a.result.manual_confirmation===true),question);});
    trackDetail(b);b.className=cmd==='order.batch-cancel'?'native-batch-secondary':'native-batch-primary';actions.append(b);
   };
   if(manager&&state==='requested')action('order.batch-approve','主管整單核准','approved','確定核准完整廠商單？');
   if(state==='approved'){
    const message=nativeLineDraft(data),area=el('textarea');area.readOnly=true;area.value=message;area.rows=10;trackDetail(area,true);
    detailPane.append(area,el('p','請在 LINE 選對廠商並自行送出；人工確認不是平台送達或已讀回執。'));
    const copy=button('複製 LINE 文字',async()=>{if(!owns())return;try{await navigator.clipboard.writeText(message);
     if(owns())report('已複製草稿，請自行核對並送出。');}catch{if(owns()){area.focus();area.select();report('請手動複製已選取的文字。');}}});
    const share=button('開啟 LINE 分享畫面',()=>{if(owns()&&globalThis.confirm('開啟 LINE 分享，請選擇正確廠商；不會自動送出。')&&owns())
     globalThis.open('https://line.me/R/share?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');});
    trackDetail(copy);trackDetail(share);copy.className='native-batch-primary';share.className='native-batch-secondary';actions.append(copy,share);
    if(!sent)action('order.batch-mark-sent','我已在 LINE 手動送出','approved','確定已在 LINE 手動按下送出？這不是送達回執。');
    if(manager){
     if(pricedReceiptEnabled!==true)action('order.batch-receive','整張驗收入庫','received','確定所有品項均已驗收？此次僅登錄庫存。');
     else{
      const priceFields=[];
      detailPane.append(el('p','進價留空不新增歷史進價；輸入單價時須確認計價單位及生效日期。'));
      const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Taipei'});
      for(const row of data.rows){
       const line=priceRows.get(row.id);
       const amount=input('number'),unit=input('text'),date=input('date');
       amount.min='0.01';amount.max='1000000000';amount.step='0.01';unit.maxLength=20;unit.value=row.unit;date.value=today;
       for(const n of [amount,unit,date])trackDetail(n,true);amount.inputMode='decimal';amount.placeholder='選填';
       priceFields.push({row,amount,unit,date});
       line.append(label('單價（元）',amount),label('計價單位',unit),label('生效日期',date));
      }
      const receive=button('整張驗收入庫',()=>{
       if(!owns())return;
       const prices=Object.create(null);
       for(const {row,amount,unit,date} of priceFields){
        if(amount.validity?.badInput||(typeof amount.checkValidity==='function'&&!amount.checkValidity())){
         report('請修正「'+row.ingredient_name+'」進價格式。',true);return;}
        const value=amount.value.trim();if(!value)continue;
        const day=date.value,u=unit.value.trim();
        if(!/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,2})?$/.test(value)||Number(value)<=0||Number(value)>1000000000||
         !txt(u,20)||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day+'T00:00:00Z'))||
         new Date(day+'T00:00:00Z').toISOString().slice(0,10)!==day){
         report('請確認「'+row.ingredient_name+'」單價、計價單位及日期。',true);return;}
        prices[row.id]={unit_price_twd:value,unit:u,price_date:day};
       }
       const n=Object.keys(prices).length,command={number,expected_status:state,...(n?{prices}:{})};
       return run(n?'/api/order-batch/receive-priced':'/api/order-batch/change','order.batch-receive',command,
        (a,k)=>a?.ok===true&&a.result?.request_id===k&&a.result?.number===number&&a.result?.status==='received'&&
         a.result?.item_count===data.rows.length&&(n?a.result?.price_count===n:a.result?.price_count===undefined),
        n?'確定所有品項均已驗收，並同步新增 '+n+' 筆歷史進價？':'確定所有品項均已驗收？未填進價將不新增歷史價格。');
      });
      trackDetail(receive);receive.className='native-batch-primary';actions.append(receive);
     }
    }
   }
   if(manager&&['requested','approved'].includes(state))action('order.batch-cancel','取消整張單','cancelled','確定取消？如已通知廠商，仍須人工聯絡取消。');
   actions.append(close);detailPane.append(actions);
  }catch(e){if(alive()&&activeDialog===detailModal&&ticket===viewTicket)failure(e);}
 };
 const browse=el('div');browse.className='native-batch-browse';
 const manual=input('text');manual.maxLength=36;manual.placeholder='POB-完整廠商單號';
 const find=button('查詢完整廠商單',()=>{if(!GROUP.test(manual.value.trim())){report('請輸入完整 POB 廠商單號。',true);return;}return open(manual.value.trim());});
 controls.push(manual,find);privateInputs.push(manual);browse.append(label('歷史廠商單號',manual),find);
 find.className='native-batch-secondary';panel.append(start,browse,createModal.dialog,detailModal.dialog);if(current()){pane.prepend(panel);return {open};}
}
