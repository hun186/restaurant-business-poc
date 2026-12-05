// Isolated Native D1 batch-create transaction candidate (#284).
// NOT imported by the public Worker. Caller must separately authenticate,
// validate HTTP/CSRF and obtain explicit release authorization before exposure.
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const uuid=x=>typeof x==='string'&&UUID.test(x);
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
const quantity=q=>typeof q==='number'&&Number.isFinite(q)&&q>=0.001&&q<=1000000&&Math.abs(q*1000-Math.round(q*1000))<1e-7;
const supplier=x=>typeof x==='string'&&x.length<=120&&x.trim().length>0&&!/[\x00-\x1f\x7f]/.test(x);
const reject=()=>{throw Error('E_ORDER_BATCH_INVALID');};
export function planNativeOrderBatch(data){
 if(!exact(data,'items,location_id')||!uuid(data.location_id)||!Array.isArray(data.items)||
  data.items.length<1||data.items.length>60)reject();
 const seen=new Set(),vendors=new Map();
 for(const item of data.items){
  if(!exact(item,'ingredient_id,qty,supplier')||!uuid(item.ingredient_id)||!quantity(item.qty)||
     !supplier(item.supplier)||seen.has(item.ingredient_id))reject();
  seen.add(item.ingredient_id);
  const name=item.supplier.trim();
  if(!vendors.has(name))vendors.set(name,[]);
  vendors.get(name).push({ingredient_id:item.ingredient_id,qty:item.qty});
 }
 const lines=[],groups=[];
 for(const [name,items] of vendors){
  const groupId=crypto.randomUUID(),number='POB-'+groupId.replaceAll('-','').toUpperCase();
  const ids=[];
  for(const [i,item] of items.entries()){
   const id=crypto.randomUUID();ids.push(id);
   lines.push({id,number:number+'-'+String(i+1).padStart(3,'0'),ingredient_id:item.ingredient_id,qty:item.qty,supplier:name});
  }
  groups.push({audit_id:groupId,number,supplier:name,item_count:ids.length,ids});
 }
 return {location_id:data.location_id,lines,groups};
}
// Four statements regardless of item count. The first statement deliberately
// uses a NOT NULL constraint failure on denied authority/invalid ingredients;
// unlike zero-row INSERT, that aborts the entire D1 batch.
export async function createNativeOrderBatchInternal(db,principal,data,key){
 if(!uuid(key)||!uuid(principal?.id)||!['owner','manager','staff'].includes(principal.role)||
  typeof principal.token_hash!=='string'||!/^[0-9a-f]{64}$/.test(principal.token_hash)||
  typeof principal.csrf!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(principal.csrf)||
  typeof db?.prepare!=='function'||typeof db?.batch!=='function')reject();
 const plan=planNativeOrderBatch(data),loc=plan.location_id,lines=JSON.stringify(plan.lines),
  groups=JSON.stringify(plan.groups),n=plan.lines.length,g=plan.groups.length,p=principal;
 const prepare=(sql,...args)=>db.prepare(sql).bind(...args);
 const actor="u.id=? AND u.role=? AND u.active=1 AND u.role IN ('owner','manager','staff') "+
  "AND s.token_hash=? AND s.csrf_token=? AND s.expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now') "+
  "AND EXISTS(SELECT 1 FROM locations l WHERE l.id=? AND l.active=1) "+
  "AND (u.role='owner' OR EXISTS(SELECT 1 FROM user_locations ul WHERE ul.user_id=u.id AND ul.location_id=?)) "+
  "AND EXISTS(SELECT 1 FROM cloud_schema_contract WHERE id=1 AND contract_version=3)";
 const steps=[
  prepare("INSERT INTO audit_logs(id,actor_id,actor_name,action,entity,entity_id,location_id,detail) "+
   "VALUES(?,?,COALESCE((SELECT username FROM users WHERE id=?),''),'order.batch-create-request','purchase_orders',NULL,?, "+
   "CASE WHEN EXISTS(SELECT 1 FROM users u JOIN sessions s ON s.user_id=u.id WHERE "+actor+") "+
   "AND NOT EXISTS(SELECT 1 FROM audit_logs WHERE lower(id)=?) "+
   "AND NOT EXISTS(SELECT 1 FROM json_each(?) j WHERE NOT EXISTS(SELECT 1 FROM ingredients i WHERE i.id=json_extract(j.value,'$.ingredient_id') AND i.active=1)) "+
   "THEN ? ELSE NULL END)",key,p.id,p.id,loc,p.id,p.role,p.token_hash,p.csrf,loc,loc,key,lines,
   JSON.stringify({item_count:n,group_count:g})),
  prepare("INSERT INTO purchase_orders(id,number,location_id,ingredient_id,supplier,qty,created_by) "+
   "SELECT json_extract(j.value,'$.id'),json_extract(j.value,'$.number'),?,json_extract(j.value,'$.ingredient_id'),"+
   "json_extract(j.value,'$.supplier'),json_extract(j.value,'$.qty'),? FROM json_each(?) j",loc,p.id,lines),
  prepare("INSERT INTO audit_logs(id,actor_id,actor_name,action,entity,entity_id,location_id,detail) "+
   "SELECT json_extract(j.value,'$.audit_id'),?,(SELECT username FROM users WHERE id=?),'order.batch-create','purchase_orders',"+
   "json_extract(j.value,'$.ids[0]'),?,json_object('number',json_extract(j.value,'$.number'),'supplier',json_extract(j.value,'$.supplier'),"+
   "'line_count',json_extract(j.value,'$.item_count')) FROM json_each(?) j",p.id,p.id,loc,groups),
  prepare("UPDATE audit_logs SET detail=CASE WHEN "+
   "(SELECT COUNT(*) FROM json_each(?) j JOIN purchase_orders o ON o.id=json_extract(j.value,'$.id') "+
   "WHERE o.number=json_extract(j.value,'$.number') AND o.location_id=? AND o.created_by=? AND o.status='requested' "+
   "AND o.ingredient_id=json_extract(j.value,'$.ingredient_id') AND o.supplier=json_extract(j.value,'$.supplier') AND o.qty=json_extract(j.value,'$.qty'))=? "+
   "AND (SELECT COUNT(*) FROM json_each(?) j JOIN audit_logs a ON a.id=json_extract(j.value,'$.audit_id') "+
   "WHERE a.actor_id=? AND a.location_id=? AND a.action='order.batch-create' AND a.entity='purchase_orders' "+
   "AND a.entity_id=json_extract(j.value,'$.ids[0]') AND json_extract(a.detail,'$.number')=json_extract(j.value,'$.number') "+
   "AND json_extract(a.detail,'$.supplier')=json_extract(j.value,'$.supplier') AND json_extract(a.detail,'$.line_count')=json_extract(j.value,'$.item_count'))=? "+
   "THEN detail ELSE NULL END WHERE id=? AND action='order.batch-create-request' AND actor_id=?",
   lines,loc,p.id,n,groups,p.id,loc,g,key,p.id)
 ];
 const result=await db.batch(steps),expected=[1,n,g,1];
 if(!Array.isArray(result)||result.length!==4||result.some((r,i)=>r?.success===false||(r?.meta?.changes??r?.changes)!==expected[i]))
  throw Error('E_ORDER_BATCH_UNCERTAIN_NO_RETRY');
 return {request_id:key,groups:plan.groups.map(({audit_id,...row})=>row)};
}
