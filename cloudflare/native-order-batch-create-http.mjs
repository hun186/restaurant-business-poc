// Native supplier-split creation HTTP boundary. Default OFF, independent of
// the existing single-item write gate. No automatic LINE transmission.
import {nativeOrderWriteEnabled} from './native-order-http.mjs';
import {loadPrincipal,authorizedMutation,hasAccess} from './auth-core.mjs';
import {createNativeOrderBatchInternal} from './native-order-batch-create-internal.mjs';
const UUID=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const LIMIT=32768;
const reply=(status,body)=>new Response(JSON.stringify(body),{status,headers:{
 'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store, max-age=0',
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
export const nativeOrderBatchWriteEnabled=env=>nativeOrderWriteEnabled(env)&&
 env?.CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE==='operator-released';
// Dedicated budget: the regular 8192-byte training reader cannot carry 60
// distinct 120-character Chinese supplier names. No relaxation of login limits.
export async function readBatchBody(request,declared){
 const reader=request.body?.getReader();if(!reader)throw Error('E_BODY');
 const deadline=performance.now()+2000,bytes=new Uint8Array(LIMIT);
 let size=0,chunks=0;
 try{
  for(;;){
   const remaining=Math.ceil(deadline-performance.now());if(remaining<=0)throw Error('E_BODY');
   let timer,next;
   try{next=await Promise.race([reader.read(),new Promise((_,reject)=>{
    timer=setTimeout(()=>reject(Error('E_BODY')),remaining);
   })]);}finally{clearTimeout(timer);}
   if(next.done)break;
   if(++chunks>256||!(next.value instanceof Uint8Array)||size+next.value.byteLength>LIMIT)throw Error('E_BODY');
   bytes.set(next.value,size);size+=next.value.byteLength;
  }
  if(!size||(declared!==null&&size!==Number(declared)))throw Error('E_BODY');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));
 }finally{
  try{Promise.resolve(reader.cancel()).catch(()=>{});}catch{}
  try{reader.releaseLock();}catch{}
 }
}
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===keys;
export async function nativeOrderBatchCreateHttp(request,env){
 if(!nativeOrderBatchWriteEnabled(env))return reply(503,{code:'E_NOT_READY'});
 if(request?.method!=='POST')return reply(405,{code:'METHOD_NOT_ALLOWED'});
 try{
  const u=new URL(request.url);
  if(u.protocol!=='https:'||u.pathname!=='/api/order-batch/create'||u.search||u.hash)
   return reply(400,{code:'E_INVALID_REQUEST'});
  if(request.headers.get('sec-fetch-site')!=='same-origin'||request.headers.has('authorization')||
   request.headers.has('x-forwarded-user'))return reply(403,{code:'E_FORBIDDEN'});
  if(request.headers.get('content-type')!=='application/json'||request.headers.has('content-encoding'))
   return reply(415,{code:'E_INVALID_REQUEST'});
  const length=request.headers.get('content-length');
  if(length!==null&&(!/^(0|[1-9][0-9]*)$/.test(length)||Number(length)>LIMIT))
   return reply(413,{code:'E_INVALID_REQUEST'});
  const db=env.DB,p=await loadPrincipal(db,request);
  if(!p)return reply(401,{code:'E_UNAUTHENTICATED'});
  if(!authorizedMutation(request,p,'staff'))return reply(403,{code:'E_FORBIDDEN'});
  const key=request.headers.get('x-idempotency-key');
  if(typeof key!=='string'||!UUID.test(key))return reply(400,{code:'E_IDEMPOTENCY_KEY'});
  let raw;try{raw=await readBatchBody(request,length);}catch{return reply(400,{code:'E_INVALID_COMMAND'});}
  if(!exact(raw,'action,data')||raw.action!=='order.batch-create'||
   !exact(raw.data,'items,location_id')||typeof raw.data.location_id!=='string'||!UUID.test(raw.data.location_id))
   return reply(400,{code:'E_INVALID_COMMAND'});
  if(!hasAccess(p,'staff',raw.data.location_id))return reply(403,{code:'E_FORBIDDEN'});
  const schema=await db.prepare('SELECT contract_version FROM cloud_schema_contract WHERE id=1').first();
  if(schema?.contract_version!==3)return reply(503,{code:'E_SCHEMA_NOT_READY'});
  let result;
  try{result=await createNativeOrderBatchInternal(db,p,raw.data,key.toLowerCase());}
  catch(e){if(e?.message==='E_ORDER_BATCH_INVALID')return reply(400,{code:'E_INVALID_COMMAND'});
   return reply(503,{code:'E_ORDER_BATCH_UNCERTAIN_NO_RETRY'});}
  return reply(200,{ok:true,result});
 }catch{return reply(503,{code:'E_ORDER_BATCH_UNCERTAIN_NO_RETRY'});}
}
