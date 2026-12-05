'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const loaded=import('../tools/cloudflare-native-first-phase-public-readonly.mjs');
const base=()=>({
 mode:'native',login_enabled:true,
 task_write_enabled:true,catalog_write_enabled:true,order_write_enabled:true,
 stocktake_write_enabled:true,repair_write_enabled:true,
 order_batch_write_enabled:false,order_batch_priced_receipt_enabled:false,
 price_write_enabled:false,stock_usage_write_enabled:false,
 stock_v4_gate_enabled:false,supplier_return_gate_enabled:false
});
const json=(value,status=200)=>new Response(JSON.stringify(value),{
 status,headers:{'content-type':'application/json','cache-control':'no-store'}
});
const canonicalOwner=fs.readFileSync(path.join(__dirname,'..',
 'vercel-demo/owner-app.html'),'utf8');
const html=(body=canonicalOwner)=>new Response(body,{
 status:200,headers:{'content-type':'text/html'}
});
function fixture(overrides={}){
 const calls=[],replies={
  '/api/native/status':json(base()),
  '/api/login':json({code:'METHOD_NOT_ALLOWED'},405),
  '/api/me':json({error:'請先登入'},401),
  '/owner-app':html(),
  ...overrides
 };
 const fetchImpl=async(url,options)=>{
  calls.push({url,options});
  return replies[new URL(url).pathname];
 };
 return {calls,fetchImpl};
}
test('Native public first-phase check uses four credential-free GET requests',async()=>{
 const m=await loaded,f=fixture();
 const result=await m.inspectNativeFirstPhasePublic({fetchImpl:f.fetchImpl});
 assert.equal(result.status,'NATIVE_FIRST_PHASE_PUBLIC_READONLY_PASS');
 assert.equal(result.all_five_core_gates_open,true);
 assert.equal(result.second_stage_v4_gates_closed,true);
 assert.equal(result.order_batch_write_gate_open,false);
 assert.equal(result.order_batch_priced_receipt_gate_open,false);
 assert.equal(result.five_business_writes_executed,false);
 assert.equal(result.authenticated_owner_uat_verified,false);
 assert.equal(result.backup_freshness_verified,false);
 assert.equal(result.release_authorized,false);
 assert.deepEqual(f.calls.map(c=>new URL(c.url).pathname),
  ['/api/native/status','/api/login','/api/me','/owner-app']);
 for(const c of f.calls){
  assert.equal(new URL(c.url).origin,m.HOST);
  assert.equal(c.options.method,'GET');
  assert.equal(c.options.redirect,'manual');
  assert.equal(c.options.credentials,'omit');
  assert.equal(c.options.body,undefined);
 }
});
test('Strict status shape, core gates and v4 defaults fail closed',async()=>{
 const m=await loaded;
 for(const key of ['login_enabled','task_write_enabled','catalog_write_enabled',
  'order_write_enabled','stocktake_write_enabled','repair_write_enabled']){
  const input=base();input[key]=false;
  await assert.rejects(m.inspectNativeFirstPhasePublic({
   fetchImpl:fixture({'/api/native/status':json(input)}).fetchImpl}),
   /E_NATIVE_FIRST_PHASE_READONLY/);
 }
 for(const name of ['stock_v4_gate_enabled','supplier_return_gate_enabled']){
  const input=base();input[name]=true;
  await assert.rejects(m.inspectNativeFirstPhasePublic({
   fetchImpl:fixture({'/api/native/status':json(input)}).fetchImpl}),
   /E_NATIVE_FIRST_PHASE_READONLY/);
 }
 const changed=base();changed.mode='demo';
 assert.throws(()=>m.attestNativeFirstPhaseStatus(changed),/E_NATIVE_FIRST_PHASE_READONLY/);
});
test('Leaked anonymous identity, unknown HTML and login GET bypass are rejected',async()=>{
 const m=await loaded;
 const broken=[
  {'/api/login':json({code:'OK'},200)},
  {'/api/me':json({user:{role:'owner'},csrf:'secret'},401)},
  {'/owner-app':new Response('wrong markup',{
   status:200,headers:{'content-type':'text/html'}})}
 ];
 for(const override of broken)
  await assert.rejects(m.inspectNativeFirstPhasePublic({
   fetchImpl:fixture(override).fetchImpl}),/E_NATIVE_FIRST_PHASE_READONLY/);
});

test('CSP must be one exact enforcing meta in <head>, never text/comment/permissive policy',async()=>{
 const m=await loaded;
 const approved="<meta http-equiv=\"Content-Security-Policy\" content=\""+
  "default-src 'none'; script-src 'self'; style-src 'self'; "+
  "connect-src 'self'; form-action 'self'; base-uri 'none'\">";
 assert(canonicalOwner.includes(approved),'expected source CSP tag');
 for(const replacement of [
  '<!-- '+approved+' -->',
  '<template>'+approved+'</template>',
  '<noscript>'+approved+'</noscript>',
  '<script type="text/plain">'+approved+'</script>',
  approved.replace('http-equiv="Content-Security-Policy" ',''),
  approved.replace("script-src 'self'","script-src *"),
  approved.replace("form-action 'self'","form-action *"),
  approved.replace("default-src 'none'","default-src *"),
  '',
  approved+' '+approved
 ]){
  const altered=canonicalOwner.replace(approved,replacement);
  await assert.rejects(m.inspectNativeFirstPhasePublic({
   fetchImpl:fixture({'/owner-app':html(altered)}).fetchImpl
  }),/E_NATIVE_FIRST_PHASE_READONLY/);
 }
});

test('CSP fails when the entire head is wrapped in inert outer HTML containers',async()=>{
 const m=await loaded;
 const wraps=[
  canonicalOwner.replace('<head>','<template><head>')
   .replace('</head>','</head></template>'),
  canonicalOwner.replace('<head>','<script type="text/plain"><head>')
   .replace('</head>','</head></script>'),
  canonicalOwner.replace('<head>','<noscript><head>')
   .replace('</head>','</head></noscript>'),
  canonicalOwner.replace('<!doctype html>','<template><!doctype html>')
   .replace('</html>','</html></template>'),
  canonicalOwner.replace('<head>','<div><head>')
   .replace('</head>','</head></div>')
 ];
 for(const modified of wraps){
  await assert.rejects(m.inspectNativeFirstPhasePublic({
   fetchImpl:fixture({'/owner-app':html(modified)}).fetchImpl
  }),/E_NATIVE_FIRST_PHASE_READONLY/);
 }
});

test('No network exception or malformed response may masquerade as public PASS',async()=>{
 const m=await loaded;
 await assert.rejects(m.inspectNativeFirstPhasePublic({
  fetchImpl:async()=>{throw Error('synthetic private diagnostic');}
 }),/E_NATIVE_FIRST_PHASE_READONLY/);
 for(const response of [
  new Response('{broken',{status:200,headers:{
   'content-type':'application/json','cache-control':'no-store'}}),
  new Response('x'.repeat(17000),{status:200,headers:{
   'content-type':'application/json','cache-control':'no-store'}}),
  new Response(JSON.stringify(base()),{status:200,headers:{
   'content-type':'application/json','cache-control':'no-store','set-cookie':'bad'}})
 ]){
  await assert.rejects(m.inspectNativeFirstPhasePublic({
   fetchImpl:fixture({'/api/native/status':response}).fetchImpl
  }),/E_NATIVE_FIRST_PHASE_READONLY/);
 }
});
test('New workflow is credential-free and limited to successful main push / manual opt-in',()=>{
 const root=path.join(__dirname,'..');
 const workflow=fs.readFileSync(path.join(root,
  '.github/workflows/cloudflare-native-first-phase-public-readonly.yml'),'utf8');
 assert.match(workflow,/workflow_run:/);
 assert.match(workflow,/workflow_dispatch:/);
 assert.match(workflow,/head_branch == 'main'/);
 assert.match(workflow,/conclusion == 'success'/);
 assert.match(workflow,/event == 'push'/);
 assert.match(workflow,/cloudflare-hosted-probe-preflight.mjs/);
 assert.doesNotMatch(workflow,/secrets[.]|CLOUDFLARE_API_TOKEN|wrangler deploy|d1 execute/);
});

test('batch capability states are exact booleans and informational, never readiness prerequisites',async()=>{
 const m=await loaded;
 for(const [batch,priced,price] of [[false,false,false],[true,false,false],[true,true,true]]){
  const input={...base(),order_batch_write_enabled:batch,order_batch_priced_receipt_enabled:priced,price_write_enabled:price};
  const result=await m.inspectNativeFirstPhasePublic({fetchImpl:fixture({'/api/native/status':json(input)}).fetchImpl});
  assert.equal(result.order_batch_write_gate_open,batch);
  assert.equal(result.order_batch_priced_receipt_gate_open,priced);
  assert.equal(result.price_write_gate_open,price);
  assert.equal(result.release_authorized,false);
  assert.equal(result.authenticated_owner_uat_verified,false);
 }
 for(const k of Object.keys(base())){
  const missing=base();delete missing[k];
  assert.throws(()=>m.attestNativeFirstPhaseStatus(missing),e=>e.stage==='STATUS'&&e.reason==='INVALID_SHAPE');
  if(k!=='mode')for(const value of ['true',1,null,{}]){
   assert.throws(()=>m.attestNativeFirstPhaseStatus({...base(),[k]:value}),e=>e.stage==='STATUS'&&e.reason==='INVALID_SHAPE');
  }
 }
 assert.throws(()=>m.attestNativeFirstPhaseStatus({...base(),unknown_future_gate:true}),e=>e.stage==='STATUS'&&e.reason==='INVALID_SHAPE');
});
test('current actual Worker native status shape reaches existing core-gate validation without DB access',async()=>{
 const m=await loaded,{default:worker}=await import('../cloudflare/worker.mjs');
 const env={CLOUD_AUTH_PHASE:'native-production',CLOUD_NATIVE_LOGIN_GATE:'operator-released',
  NATIVE_AUTH_SOURCE_PEPPER:'synthetic-first-phase-status-pepper-long-enough',
  CLOUD_NATIVE_ORDER_WRITE_GATE:'operator-released',
  CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE:'operator-released',
  CLOUD_NATIVE_PRICE_WRITE_GATE:'operator-released',
  DB:{prepare(){throw Error('status must not read DB');},batch(){throw Error('status must not write DB');}}};
 const response=await worker.fetch(new Request(m.HOST+'/api/native/status'),env);
 assert.equal(response.status,200);
 const actual=await response.json();
 assert.deepEqual(Object.keys(actual).sort(),Object.keys(base()).sort());
 assert.equal(actual.mode,'native');assert.equal(actual.order_batch_write_enabled,true);
 assert.equal(actual.order_batch_priced_receipt_enabled,true);
 assert.throws(()=>m.attestNativeFirstPhaseStatus(actual),e=>e.stage==='STATUS'&&e.reason==='CORE_WRITE_GATE_NOT_READY');
});
