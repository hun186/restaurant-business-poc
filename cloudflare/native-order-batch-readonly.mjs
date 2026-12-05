// Native D1 grouped-order read-only contract. No mutation or LINE transmission.
import {nativeLoginEnabled} from './native-login-http.mjs';
import {nativeOrderWriteEnabled} from './native-order-http.mjs';
import {nativeBusinessDate} from './native-pricing-costs.mjs';
import {loadPrincipal,hasAccess} from './auth-core.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const GROUP=/^POB-[A-F0-9]{32}$/;
const STATES=new Set(['requested','approved','received','cancelled']);
const HEADERS={'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store, max-age=0',
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:HEADERS});
const actor="EXISTS(SELECT 1 FROM users a JOIN sessions s ON s.user_id=a.id "+
 "WHERE a.id=? AND a.role=? AND a.active=1 AND s.token_hash=? AND s.csrf_token=? "+
 "AND s.expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now') "+
 "AND EXISTS(SELECT 1 FROM cloud_schema_contract WHERE id=1 AND contract_version=3) "+
 "AND (a.role='owner' OR EXISTS(SELECT 1 FROM user_locations ul WHERE ul.user_id=a.id AND ul.location_id=l.id)))";
const args=p=>[p.id,p.role,p.token_hash,p.csrf];
const validText=(x,max)=>typeof x==='string'&&x.length>0&&x.length<=max&&!/[\x00-\x1f\x7f]/.test(x);
async function rows(db,sql,params,max){
 const result=await db.prepare(sql).bind(...params).all();
 if(!Array.isArray(result?.results)||result.results.length>max)throw Error('E_ORDER_BATCH_ROWS');
 return result.results;
}
export async function nativeOrderBatchReadonlyHttp(request,env){
 if(!nativeLoginEnabled(env)||!nativeOrderWriteEnabled(env)||typeof env?.DB?.prepare!=='function')
  return reply(503,{code:'E_NOT_READY'});
 if(request?.method!=='GET')return reply(405,{code:'METHOD_NOT_ALLOWED'});
 try{
  const u=new URL(request.url),suggestions=u.pathname==='/api/order-batch/suggestions';
  if(u.protocol!=='https:'||u.hash||u.search.length>100||
   (!suggestions&&u.pathname!=='/api/order-batch'))return reply(400,{code:'E_BAD_QUERY'});
  if(request.headers.get('sec-fetch-site')!=='same-origin'||request.headers.has('authorization')||
   request.headers.has('x-forwarded-user'))return reply(403,{code:'E_FORBIDDEN'});
  const key=suggestions?'location_id':'number',keys=[...u.searchParams.keys()],value=u.searchParams.get(key);
  if(keys.length!==1||keys[0]!==key||!(suggestions?UUID:GROUP).test(value||''))
   return reply(400,{code:'E_BAD_QUERY'});
  const db=env.DB,p=await loadPrincipal(db,request);
  if(!p)return reply(401,{code:'E_UNAUTHENTICATED'});
  const schema=await db.prepare('SELECT contract_version FROM cloud_schema_contract WHERE id=1').first();
  if(schema?.contract_version!==3)return reply(503,{code:'E_SCHEMA_NOT_READY'});
  if(suggestions){
   if(!hasAccess(p,'staff',value))return reply(403,{code:'E_FORBIDDEN'});
   const date=nativeBusinessDate(env);
   const found=await rows(db,"SELECT i.id AS ingredient_id,l.id AS location_id,i.name AS ingredient_name,i.unit,p.supplier "+
    "FROM locations l JOIN ingredient_prices p ON p.location_id=l.id JOIN ingredients i ON i.id=p.ingredient_id "+
    "WHERE l.id=? AND l.active=1 AND i.active=1 AND "+actor+
    " AND p.rowid=(SELECT p2.rowid FROM ingredient_prices p2 WHERE p2.location_id=l.id AND p2.ingredient_id=i.id "+
    "AND length(trim(p2.supplier))>0 AND p2.price_date<=? ORDER BY p2.price_date DESC,p2.created_at DESC,p2.rowid DESC LIMIT 1) "+
    "ORDER BY i.name,i.id LIMIT 501",[value,...args(p),date],501);
   if(!found.every(r=>UUID.test(r.ingredient_id||'')&&r.location_id===value&&
     validText(r.ingredient_name,150)&&validText(r.unit,80)&&validText(r.supplier,120)))
    throw Error('E_ORDER_BATCH_ROWS');
   return reply(200,{mode:'native_d1',rows:found.slice(0,500),truncated:found.length>500});
  }
  // Query the complete group before filtering or limiting; malformed or mixed
  // store/creator/supplier membership cannot yield a partial authorized group.
  const query="WITH g AS (SELECT * FROM purchase_orders WHERE substr(number,1,37)=?), "+
   "confirmation AS (SELECT a.at,a.actor_name FROM audit_logs a JOIN g f ON f.number=? AND a.entity_id=f.id "+
   "WHERE a.action='order.batch-mark-sent' AND a.entity='purchase_orders' AND a.location_id=f.location_id "+
   "AND CASE WHEN json_valid(a.detail) THEN json_extract(a.detail,'$.number')=? AND json_extract(a.detail,'$.manual_confirmation')=1 ELSE 0 END) "+
   "SELECT o.id,o.number,o.location_id,o.ingredient_id,o.supplier,o.qty,o.status,o.created_at,"+
   "i.name AS ingredient_name,i.unit,l.name AS location_name,(SELECT COUNT(*) FROM g) AS total,"+
   "(SELECT COUNT(*) FROM confirmation) AS sent_count,(SELECT at FROM confirmation LIMIT 1) AS sent_at,"+
   "(SELECT actor_name FROM confirmation LIMIT 1) AS sent_actor "+
   "FROM g o JOIN locations l ON l.id=o.location_id AND l.active=1 JOIN ingredients i ON i.id=o.ingredient_id "+
   "WHERE "+actor+" AND (?<>'staff' OR o.created_by=?) "+
   "AND NOT EXISTS(SELECT 1 FROM g bad WHERE bad.location_id<>o.location_id OR bad.supplier<>o.supplier OR bad.created_by<>o.created_by) "+
   "ORDER BY o.number LIMIT 61";
  const found=await rows(db,query,[value+'-',value+'-001',value,...args(p),p.role,p.id],61);
  if(!found.length)return reply(404,{code:'E_ORDER_NOT_FOUND'});
  const f=found[0];
  if(found.length>60||f.total!==found.length||!UUID.test(f.location_id||'')||
   !validText(f.supplier,120)||!validText(f.location_name,150)||!STATES.has(f.status)||
   !Number.isInteger(f.sent_count)||f.sent_count<0||f.sent_count>1||
   (f.sent_count===1&&(!validText(f.sent_at,80)||!validText(f.sent_actor,150)))||
   new Set(found.map(r=>r.ingredient_id)).size!==found.length||
   !found.every((r,i)=>r.total===found.length&&r.number===value+'-'+String(i+1).padStart(3,'0')&&
    UUID.test(r.id||'')&&UUID.test(r.ingredient_id||'')&&r.status===f.status&&
    r.location_id===f.location_id&&r.supplier===f.supplier&&Number.isFinite(r.qty)&&r.qty>0&&
    validText(r.ingredient_name,150)&&validText(r.unit,80)))
   return reply(409,{code:'E_INVALID_GROUP'});
  return reply(200,{mode:'native_d1',number:value,supplier:f.supplier,location_id:f.location_id,
   location_name:f.location_name,created_at:f.created_at,states:[f.status],
   rows:found.map(({id,number,ingredient_id,ingredient_name,unit,qty,status})=>({id,number,ingredient_id,ingredient_name,unit,qty,status})),
   line_manual_confirmation:f.sent_count===1?{at:f.sent_at,actor_name:f.sent_actor}:null});
 }catch{return reply(503,{code:'E_ORDER_BATCH_READ_UNAVAILABLE'});}
}
