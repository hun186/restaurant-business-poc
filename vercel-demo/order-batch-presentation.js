'use strict';
// Shared presentation contract, not an authorization or transport layer.
// Native must validate the complete approved group before permitting LINE actions.
// Callers must escape text or use textContent; no HTML, network, storage or writes.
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
 root.OrderBatchPresentation=Object.freeze({lineText,detailModel});
})(globalThis);
