// #284: dormant whole-supplier-order lifecycle. No Worker import or HTTP
// authorization here; the future Native endpoint must verify origin/CSRF.
import pricingUnits from './pricing-units.cjs';
const {conversion}=pricingUnits;
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const GROUP=/^POB-[A-F0-9]{32}$/;
const uid=x=>typeof x==='string'&&UUID.test(x);
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
const invalid=()=>{throw Error('E_BATCH_LIFECYCLE_INVALID');};
const denied=()=>{throw Error('E_BATCH_LIFECYCLE_DENIED');};
const conflict=()=>{throw Error('E_BATCH_LIFECYCLE_CONFLICT');};
const qty=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0.001&&x<=1000000&&Math.abs(x*1000-Math.round(x*1000))<1e-7;
const count=r=>r?.meta?.changes??r?.changes;
function parseReceiptPrices(data,list){
 const raw=data.prices;
 if(raw===undefined)return [];
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length>60)invalid();
 const byId=new Map(list.map(r=>[r.id,r]));
 const prices=[];
 for(const [id,x] of Object.entries(raw)){
  const row=byId.get(id);
  if(!row||!exact(x,'price_date,unit,unit_price_twd')||
   (typeof x.unit_price_twd!=='string'&&typeof x.unit_price_twd!=='number')||
   !/^(0|[1-9][0-9]{0,9})(\.[0-9]{1,2})?$/.test(String(x.unit_price_twd))||
   typeof x.unit!=='string'||x.unit.length>20||!x.unit.trim()||x.unit!==x.unit.trim()||/[\x00-\x1f\x7f]/.test(x.unit)||
   typeof x.price_date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.price_date)||
   !Number.isFinite(Date.parse(x.price_date+'T00:00:00Z'))||
   new Date(x.price_date+'T00:00:00Z').toISOString().slice(0,10)!==x.price_date||
   typeof row.ingredient_unit!=='string'||conversion(1,x.unit,row.ingredient_unit)===null)invalid();
  const [whole,decimal='']=String(x.unit_price_twd).split('.');
  const cents=Number(whole)*100+Number(decimal.padEnd(2,'0'));
  if(!Number.isSafeInteger(cents)||cents<=0||cents>100000000000)invalid();
  prices.push({id:crypto.randomUUID(),audit_id:crypto.randomUUID(),reference_id:row.id,
   ingredient_id:row.ingredient_id,ingredient_unit:row.ingredient_unit,location_id:row.location_id,
   supplier:row.supplier,price_date:x.price_date,unit:x.unit,price_cents:cents});
 }
 return prices;
}
// Price recording remains opt-in at the caller, separate from receipt-only.
// No public HTTP contract change in this PR; the existing route cannot opt in.
export async function changeNativeOrderBatchInternal(db,p,command,key,priceAuthorized=false){
 if(!uid(key)||!uid(p?.id)||!['owner','manager','staff'].includes(p.role)||
    !/^[0-9a-f]{64}$/.test(p.token_hash||'')||!/^[A-Za-z0-9_-]{43}$/.test(p.csrf||'')||
    typeof db?.prepare!=='function'||typeof db?.batch!=='function'||
    !exact(command,'action,data')||(!exact(command.data,'expected_status,number')&&
     !(command.action==='order.batch-receive'&&priceAuthorized===true&&exact(command.data,'expected_status,number,prices')))||
    typeof command.data.number!=='string'||!GROUP.test(command.data.number))invalid();
 const {action,data}=command,number=data.number,prefix=number+'-',before=data.expected_status;
 const mark=action==='order.batch-mark-sent',receive=action==='order.batch-receive';
 const target=action==='order.batch-approve'&&before==='requested'?'approved':
  receive&&before==='approved'?'received':
  action==='order.batch-cancel'&&['requested','approved'].includes(before)?'cancelled':
  mark&&before==='approved'?'approved':null;
 if(!target)invalid();
 if(p.role==='staff'&&!mark)denied();
 const stmt=(sql,...a)=>db.prepare(sql).bind(...a);
 // Scope and session are checked at read time AND again within the transaction.
 const auth="EXISTS(SELECT 1 FROM users u JOIN sessions s ON s.user_id=u.id "+
  "WHERE u.id=? AND u.role=? AND u.active=1 AND s.token_hash=? AND s.csrf_token=? "+
  "AND s.expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now') "+
  "AND EXISTS(SELECT 1 FROM cloud_schema_contract WHERE id=1 AND contract_version=3) "+
  "AND (u.role='owner' OR EXISTS(SELECT 1 FROM user_locations ul WHERE ul.user_id=u.id AND ul.location_id=o.location_id)) "+
  "AND (u.role<>'staff' OR o.created_by=u.id))";
 const aa=[p.id,p.role,p.token_hash,p.csrf];
 const found=await stmt("SELECT o.id,o.number,o.location_id,o.ingredient_id,o.supplier,o.qty,o.status,o.created_by,i.unit AS ingredient_unit "+
  "FROM purchase_orders o JOIN locations l ON l.id=o.location_id AND l.active=1 JOIN ingredients i ON i.id=o.ingredient_id "+
  "WHERE substr(o.number,1,37)=? AND "+auth+" ORDER BY o.number LIMIT 61",prefix,...aa).all();
 const list=found?.results;
 if(!Array.isArray(list)||list.length>61)conflict();
 if(!list.length)denied();
 const f=list[0],n=list.length;
 if(n>60||!uid(f.location_id)||!uid(f.created_by)||typeof f.supplier!=='string'||
    !f.supplier.trim()||f.supplier.length>120||/[\x00-\x1f\x7f]/.test(f.supplier)||
    new Set(list.map(r=>r.ingredient_id)).size!==n||
    !list.every((r,i)=>uid(r.id)&&uid(r.ingredient_id)&&qty(r.qty)&&r.number===prefix+String(i+1).padStart(3,'0')&&
      r.location_id===f.location_id&&r.supplier===f.supplier&&r.created_by===f.created_by&&r.status===before))conflict();
 const loc=f.location_id;
 const prices=receive?parseReceiptPrices(data,list):[],pricePayload=JSON.stringify(prices),pc=prices.length;
 const pricePrecondition=receive?"AND NOT EXISTS(SELECT 1 FROM ingredient_prices ip JOIN purchase_orders po ON po.id=ip.reference_id WHERE ip.source='receiving' AND substr(po.number,1,37)=?) "+
  (pc?"AND (SELECT COUNT(*) FROM json_each(?) jp JOIN ingredients i ON i.id=json_extract(jp.value,'$.ingredient_id') AND i.active=1 AND i.unit=json_extract(jp.value,'$.ingredient_unit'))=? ":""):"";
 const planned=list.map(r=>({...r,...(receive?{move_id:crypto.randomUUID()}: {})}));
 const payload=JSON.stringify(planned);
 const match="o.id=json_extract(j.value,'$.id') AND o.number=json_extract(j.value,'$.number') "+
  "AND o.location_id=json_extract(j.value,'$.location_id') AND o.ingredient_id=json_extract(j.value,'$.ingredient_id') "+
  "AND o.supplier=json_extract(j.value,'$.supplier') AND o.qty=json_extract(j.value,'$.qty') "+
  "AND o.created_by=json_extract(j.value,'$.created_by')";
 const sentGuard="NOT EXISTS(SELECT 1 FROM audit_logs a WHERE a.action='order.batch-mark-sent' "+
  "AND (a.entity_id=? OR CASE WHEN json_valid(a.detail) THEN json_extract(a.detail,'$.number')=? ELSE 0 END))";
 const detail=JSON.stringify({number,supplier:f.supplier,count:n,from:before,to:target,
  ...(mark?{manual_confirmation:true,note:'操作者人工確認，並非 LINE 送達或已讀回執'}:{})});
 const steps=[stmt("INSERT INTO audit_logs(id,actor_id,actor_name,action,entity,entity_id,location_id,detail) "+
  "VALUES(?,?,COALESCE((SELECT username FROM users WHERE id=?),''),?,'purchase_orders',?,?,CASE WHEN "+
  "NOT EXISTS(SELECT 1 FROM audit_logs WHERE lower(id)=?) "+
  "AND (SELECT COUNT(*) FROM purchase_orders WHERE substr(number,1,37)=?)=? "+
  "AND (SELECT COUNT(*) FROM json_each(?) j JOIN purchase_orders o ON "+match+
  " JOIN locations l ON l.id=o.location_id AND l.active=1 JOIN ingredients i ON i.id=o.ingredient_id "+
  "WHERE o.status=? AND "+auth+(target==='cancelled'?"":" AND i.active=1")+
  " AND NOT EXISTS(SELECT 1 FROM stock_moves m WHERE m.reference_id=o.id AND m.move_type='purchase'))=? "+
  (mark?"AND "+sentGuard+" ":"")+pricePrecondition+"THEN ? ELSE NULL END)",
  key,p.id,p.id,action,f.id,loc,key,prefix,n,payload,before,...aa,n,...(mark?[f.id,number]:[]),
  ...(receive?[prefix,...(pc?[pricePayload,pc]:[])]:[]),detail)];
 const expected=[1];
 if(!mark){
  const approve=target==='approved';
  steps.push(stmt("UPDATE purchase_orders SET status=?,approved_by="+(approve?"?":"approved_by")+
   ",received_at="+(receive?"CURRENT_TIMESTAMP":"received_at")+" WHERE substr(number,1,37)=?",
   target,...(approve?[p.id]:[]),prefix));expected.push(n);
 }
 if(receive){
  steps.push(stmt("INSERT INTO stock_moves(id,ingredient_id,location_id,qty_delta,move_type,reference_id,note,actor_id) "+
   "SELECT json_extract(j.value,'$.move_id'),o.ingredient_id,o.location_id,o.qty,'purchase',o.id,?,? "+
   "FROM json_each(?) j JOIN purchase_orders o ON "+match,"多品項叫貨單 "+number,p.id,payload));expected.push(n);
 }
 if(pc){
  steps.push(stmt("INSERT INTO ingredient_prices(id,ingredient_id,location_id,price_date,price_cents,unit,supplier,source,reference_id,created_by) "+
   "SELECT json_extract(j.value,'$.id'),o.ingredient_id,o.location_id,json_extract(j.value,'$.price_date'),"+
   "json_extract(j.value,'$.price_cents'),json_extract(j.value,'$.unit'),o.supplier,'receiving',o.id,? "+
   "FROM json_each(?) j JOIN purchase_orders o ON o.id=json_extract(j.value,'$.reference_id') "+
   "JOIN ingredients i ON i.id=o.ingredient_id AND i.active=1 AND i.unit=json_extract(j.value,'$.ingredient_unit') "+
   "WHERE o.status='received'",p.id,pricePayload));expected.push(pc);
  steps.push(stmt("INSERT INTO audit_logs(id,actor_id,actor_name,action,entity,entity_id,location_id,detail) "+
   "SELECT json_extract(j.value,'$.audit_id'),?,(SELECT username FROM users WHERE id=?),'price.receiving','ingredient_prices',ip.id,ip.location_id,"+
   "json_object('reference_id',ip.reference_id,'group_number',?) FROM json_each(?) j JOIN ingredient_prices ip ON ip.id=json_extract(j.value,'$.id')",
   p.id,p.id,number,pricePayload));expected.push(pc);
 }
 const priceProof=receive?
  " AND (SELECT COUNT(*) FROM ingredient_prices ip JOIN purchase_orders o ON o.id=ip.reference_id WHERE ip.source='receiving' AND substr(o.number,1,37)=?)=?"+
  (pc?" AND (SELECT COUNT(*) FROM json_each(?) j JOIN ingredient_prices ip ON ip.id=json_extract(j.value,'$.id') "+
   "AND ip.reference_id=json_extract(j.value,'$.reference_id') AND ip.ingredient_id=json_extract(j.value,'$.ingredient_id') "+
   "AND ip.location_id=json_extract(j.value,'$.location_id') AND ip.price_date=json_extract(j.value,'$.price_date') "+
   "AND ip.price_cents=json_extract(j.value,'$.price_cents') AND ip.unit=json_extract(j.value,'$.unit') "+
   "AND ip.supplier=json_extract(j.value,'$.supplier') AND ip.source='receiving' AND ip.created_by=? "+
   "JOIN audit_logs a ON a.id=json_extract(j.value,'$.audit_id') AND a.action='price.receiving' AND a.entity='ingredient_prices' "+
   "AND a.entity_id=ip.id AND a.location_id=ip.location_id AND a.actor_id=ip.created_by "+
   "AND json_extract(a.detail,'$.reference_id')=ip.reference_id AND json_extract(a.detail,'$.group_number')=?)=?":""):"";
 // Final constraint proof covers the entire membership and exact per-line
 // ledger entries, not merely affected-row counts returned after commit.
 const ledger=receive?
  " AND (SELECT COUNT(*) FROM json_each(?) j JOIN purchase_orders o ON "+match+
   " JOIN stock_moves m ON m.id=json_extract(j.value,'$.move_id') AND m.reference_id=o.id "+
   "AND m.location_id=o.location_id AND m.ingredient_id=o.ingredient_id AND m.qty_delta=o.qty "+
   "AND m.move_type='purchase' AND m.actor_id=? WHERE o.status='received')=? "+
   "AND (SELECT COUNT(*) FROM stock_moves m JOIN purchase_orders o ON o.id=m.reference_id "+
   "WHERE substr(o.number,1,37)=? AND m.move_type='purchase')=?":"";
 steps.push(stmt("UPDATE audit_logs SET detail=CASE WHEN "+
  "(SELECT COUNT(*) FROM purchase_orders WHERE substr(number,1,37)=?)=? "+
  "AND (SELECT COUNT(*) FROM json_each(?) j JOIN purchase_orders o ON "+match+" WHERE o.status=?"+
  (target==='approved'&&!mark?" AND o.approved_by=?":"")+(receive?" AND o.received_at IS NOT NULL":"")+")=?"+
  ledger+priceProof+" THEN detail ELSE NULL END WHERE id=? AND actor_id=? AND action=?",
  prefix,n,payload,target,...(target==='approved'&&!mark?[p.id]:[]),n,
  ...(receive?[payload,p.id,n,prefix,n,prefix,pc,...(pc?[pricePayload,p.id,number,pc]:[])]:[]),key,p.id,action));expected.push(1);
 const out=await db.batch(steps);
 if(!Array.isArray(out)||out.length!==expected.length||out.some((r,i)=>r?.success===false||count(r)!==expected[i]))
  throw Error('E_BATCH_LIFECYCLE_UNCERTAIN_NO_RETRY');
 return {number,item_count:n,status:target,...(mark?{manual_confirmation:true}:{}),...(receive&&data.prices!==undefined?{price_count:pc}:{})};
}
