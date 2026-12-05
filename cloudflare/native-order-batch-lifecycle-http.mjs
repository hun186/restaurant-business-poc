// Native whole-supplier-order HTTP boundary. Same independent, default-off
// batch write gate as the create route. No external LINE request is made.
import {nativeOrderWriteEnabled} from './native-order-http.mjs';
import {bodyWithinLimit} from './native-login-http.mjs';
import {nativePriceWriteEnabled} from './native-price-http.mjs';
import {readBatchBody} from './native-order-batch-create-http.mjs';
import {loadPrincipal,authorizedMutation} from './auth-core.mjs';
import {changeNativeOrderBatchInternal} from './native-order-batch-lifecycle-internal.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const GROUP=/^POB-[A-F0-9]{32}$/;
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
const reply=(status,body)=>new Response(JSON.stringify(body),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store, max-age=0',
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
export const nativeOrderBatchLifecycleWriteEnabled=env=>nativeOrderWriteEnabled(env)&&
 env?.CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE==='operator-released';
export const nativeOrderBatchPricedReceiptEnabled=env=>nativeOrderBatchLifecycleWriteEnabled(env)&&nativePriceWriteEnabled(env);
export async function nativeOrderBatchLifecycleHttp(request,env){
 if(!nativeOrderBatchLifecycleWriteEnabled(env))return reply(503,{code:'E_NOT_READY'});
 if(request?.method!=='POST')return reply(405,{code:'METHOD_NOT_ALLOWED'});
 try{
  const u=new URL(request.url);
  const priced=u.pathname==='/api/order-batch/receive-priced';
  if(u.protocol!=='https:'||(!priced&&u.pathname!=='/api/order-batch/change')||u.search||u.hash)
   return reply(400,{code:'E_INVALID_REQUEST'});
  if(priced&&!nativeOrderBatchPricedReceiptEnabled(env))return reply(503,{code:'E_NOT_READY'});
  if(request.headers.get('sec-fetch-site')!=='same-origin'||request.headers.has('authorization')||
   request.headers.has('x-forwarded-user'))return reply(403,{code:'E_FORBIDDEN'});
  if(request.headers.get('content-type')!=='application/json'||request.headers.has('content-encoding'))
   return reply(415,{code:'E_INVALID_REQUEST'});
  const length=request.headers.get('content-length');
  if(length!==null&&(!/^(0|[1-9][0-9]*)$/.test(length)||Number(length)>(priced?32768:2048)))
   return reply(413,{code:'E_INVALID_REQUEST'});
  const db=env.DB,p=await loadPrincipal(db,request);
  if(!p)return reply(401,{code:'E_UNAUTHENTICATED'});
  if(!authorizedMutation(request,p,priced?'manager':'staff'))return reply(403,{code:'E_FORBIDDEN'});
  const key=request.headers.get('x-idempotency-key');
  if(typeof key!=='string'||!UUID.test(key))return reply(400,{code:'E_IDEMPOTENCY_KEY'});
  let raw;try{raw=priced?await readBatchBody(request,length):JSON.parse(await bodyWithinLimit(request));}catch{return reply(400,{code:'E_INVALID_COMMAND'});}
  if(!exact(raw,'action,data')||!exact(raw.data,priced?'expected_status,number,prices':'expected_status,number')||
   (priced&&(raw.action!=='order.batch-receive'||!raw.data.prices||typeof raw.data.prices!=='object'||Array.isArray(raw.data.prices)||Object.keys(raw.data.prices).length<1||Object.keys(raw.data.prices).length>60))||
   typeof raw.data.number!=='string'||!GROUP.test(raw.data.number)||
   !['order.batch-approve','order.batch-cancel','order.batch-receive','order.batch-mark-sent'].includes(raw.action))
   return reply(400,{code:'E_INVALID_COMMAND'});
  const mark=raw.action==='order.batch-mark-sent';
  if(!mark&&!authorizedMutation(request,p,'manager'))return reply(403,{code:'E_FORBIDDEN'});
  const schema=await db.prepare('SELECT contract_version FROM cloud_schema_contract WHERE id=1').first();
  if(schema?.contract_version!==3)return reply(503,{code:'E_SCHEMA_NOT_READY'});
  try{
   const result=await changeNativeOrderBatchInternal(db,p,raw,key.toLowerCase(),priced);
   return reply(200,{ok:true,result:{...result,request_id:key.toLowerCase()}});
  }catch(e){
   if(e?.message==='E_BATCH_LIFECYCLE_INVALID')return reply(400,{code:'E_INVALID_COMMAND'});
   if(e?.message==='E_BATCH_LIFECYCLE_DENIED')return reply(404,{code:'E_ORDER_NOT_FOUND'});
   if(e?.message==='E_BATCH_LIFECYCLE_CONFLICT')return reply(409,{code:'E_ORDER_STATE_CONFLICT'});
   return reply(503,{code:'E_ORDER_BATCH_UNCERTAIN_NO_RETRY'});
  }
 }catch{return reply(503,{code:'E_ORDER_BATCH_UNCERTAIN_NO_RETRY'});}
}
