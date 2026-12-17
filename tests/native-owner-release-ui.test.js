'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const HOST='https://test.invalid',A='01234567-1234-1234-1234-0123456789ab',B='abcdefab-1234-1234-1234-0123456789ab';
const metadata=id=>({id,timestamp:'2026-12-06T02:00:00Z'});
async function fixture(id=A){
 const {default:worker}=await import('../cloudflare/worker.mjs');
 const calls=[];
 const env={CF_VERSION_METADATA:metadata(id),ASSETS:{fetch(req){
  const p=new URL(req.url).pathname;calls.push({path:p,method:req.method,headers:[...req.headers]});
  const file=p==='/owner-app'?'owner-app.html':p.slice(1);
  if(!fs.existsSync(path.join(root,'vercel-demo',file)))return new Response(null,{status:404});
  return new Response(read('vercel-demo/'+file),{headers:{'content-type':file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'application/javascript','etag':'"synthetic"','cache-control':'max-age=3600'}});
 }},DB:{prepare(){throw Error('D1 forbidden');},batch(){throw Error('D1 forbidden');}}};
 return {calls,env,request:(p,options)=>worker.fetch(new Request(HOST+p,options),env)};
}
test('actual Worker serves no-store owner document and version endpoint, all entry assets version namespaced',async()=>{
 const f=await fixture(),r=await f.request('/owner-app?old=1',{headers:{cookie:'private',range:'bytes=0-1','if-none-match':'"old"'}});
 assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('etag'),null);
 const html=await r.text();
 for(const name of ['owner-app.js','owner-app.css','order-batch-shared.css','native-owner-release-ui.mjs'])assert(html.includes('/_owner-assets/'+A+'/'+name),name);
 assert.deepEqual(f.calls,[{path:'/owner-app',method:'GET',headers:[]}]);
 const v=await f.request('/api/ui-version');assert.equal(v.headers.get('cache-control'),'no-store');
 assert.deepEqual(await v.json(),{version_id:A,created_at:'2026-12-06T02:00:00.000Z'});
 assert.equal((await f.request('/api/ui-version',{method:'POST'})).status,405);
 assert.equal((await f.request('/owner-app.html')).headers.get('location'),'/owner-app');
 const head=await f.request('/owner-app',{method:'HEAD'});assert.equal(head.body,null);
 assert.equal((await f.request('/owner-app',{method:'POST'})).status,405);
});
test('same-version complete module graph, old versions and arbitrary files fail closed',async()=>{
 const f=await fixture(),g=await fixture(B),{ownerAssetNames}=await import('../cloudflare/native-owner-release-assets.mjs');
 for(const file of ownerAssetNames){
  const result=await f.request('/_owner-assets/'+A+'/'+file);
  assert.equal(result.status,200,file);assert.match(result.headers.get('cache-control'),/immutable/);
  const source=await result.text();
  for(const m of source.matchAll(/(?:from\s*|import\s*)['"]\.\/([^'"]+)['"]/g))assert(ownerAssetNames.includes(m[1]),file+': '+m[1]);
 }
 for(const p of ['/_owner-assets/'+A+'/owner-app.js','/_owner-assets/'+A+'/native-owner-display.mjs']){
  const r=await g.request(p);assert.equal(r.status,409);assert.equal(r.headers.get('cache-control'),'no-store');
 }
 for(const p of ['/_owner-assets/'+B+'/mock.js','/_owner-assets/'+B+'/owner-app.html','/_owner-assets/'+B+'/nested/owner-app.js','/_owner-assets/'+B+'/%6fwner-app.js']){
  assert.equal((await g.request(p)).status,404,p);
 }
 assert.equal((await g.request('/owner-app.js')).headers.get('cache-control'),'no-store');
 assert.equal((await g.request('/_owner-assets/'+B+'/owner-app.js',{method:'POST'})).status,405);
 const html=await (await g.request('/owner-app')).text();assert(html.includes('/_owner-assets/'+B+'/owner-app.js'));assert(!html.includes(A));
});
test('missing or malformed version metadata is honestly unversioned and never immutable',async()=>{
 const f=await fixture();delete f.env.CF_VERSION_METADATA;
 const v=await f.request('/api/ui-version');assert.deepEqual(await v.json(),{version_id:null,created_at:null});
 assert.match(await (await f.request('/owner-app')).text(),/\/_owner-assets\/local\/owner-app\.js/);
 assert.equal((await f.request('/_owner-assets/local/owner-app.js')).headers.get('cache-control'),'no-store');
 f.env.CF_VERSION_METADATA={id:'"><script>',timestamp:'now'};
 assert.deepEqual(await (await f.request('/api/ui-version')).json(),{version_id:null,created_at:null});
});
test('client foreground version detection never reloads automatically; explicit reload blocks open dialog and pending write',async()=>{
 const {installOwnerRelease,loadedOwnerVersion,validOwnerRelease}=await import('../vercel-demo/native-owner-release-ui.mjs');
 const events={},attrs={},status={},button={disabled:true,addEventListener:(k,v)=>events[k]=v,getAttribute:k=>attrs[k]},shortcut={hidden:true,disabled:true,addEventListener:(k,v)=>events.shortcut=v},calls=[];
 let opened=false,confirm=true,alerted=0,nav=[];
 const doc={getElementById:k=>({'native-release-status':status,'native-release-reload':button,'native-release-shortcut':shortcut}[k]),querySelector:()=>opened?{}:null,visibilityState:'visible',addEventListener:(k,v)=>events[k]=v};
 const win={location:{origin:HOST,replace:v=>nav.push(v)},confirm:()=>confirm,alert:()=>alerted++,addEventListener:(k,v)=>events[k]=v};
 let version=B,fail=false;
 const fetchImpl=async(url,opts)=>{calls.push({url,opts});if(fail)throw Error('unavailable');return new Response(JSON.stringify({version_id:version,created_at:'2026-12-06T02:00:00.000Z'}),{headers:{'content-type':'application/json'}})};
 assert.equal(loadedOwnerVersion(HOST+'/_owner-assets/'+A+'/native-owner-release-ui.mjs'),A);
 assert.equal(validOwnerRelease({version_id:B,created_at:null,secret:'bad'}),false);
 const release=installOwnerRelease({doc,win,fetchImpl,loadedUrl:HOST+'/_owner-assets/'+A+'/native-owner-release-ui.mjs'});
 assert.equal(shortcut.hidden,true);
 await new Promise(resolve=>setImmediate(resolve));assert.match(status.textContent,/有新版/);assert.equal(nav.length,0);assert.equal(button.disabled,false);
 assert.equal(shortcut.hidden,false);assert.equal(shortcut.disabled,false);
 assert.equal(calls[0].url,'/api/ui-version');assert.equal(calls[0].opts.credentials,'omit');assert.equal(calls[0].opts.cache,'no-store');
 events.pageshow();await new Promise(resolve=>setImmediate(resolve));assert.equal(nav.length,0);
 opened=true;events.shortcut();opened=false;attrs['data-write-pending']='1';events.shortcut();attrs['data-write-pending']='0';assert.equal(alerted,2);
 confirm=false;events.shortcut();assert.equal(nav.length,0);confirm=true;events.shortcut();assert.equal(nav.length,1);
 const target=new URL(nav[0]);assert.equal(target.origin,HOST);assert.equal(target.pathname,'/owner-app');assert.equal(target.searchParams.get('v'),B);assert(target.searchParams.has('reload'));
 version=A;await release.check();assert.equal(shortcut.hidden,true);assert.equal(shortcut.disabled,true);assert.match(status.textContent,/版本建立/);
 events.shortcut();assert.equal(nav.length,1);
 version=null;await release.check();assert.equal(shortcut.hidden,true);
 version=B;await release.check();assert.equal(shortcut.hidden,false);
 fail=true;await release.check();assert.equal(shortcut.hidden,true);assert.match(status.textContent,/暫時無法確認/);
 confirm=true;events.click();assert.equal(nav.length,2);assert.equal(new URL(nav[1]).searchParams.has('v'),false);
});
test('version metadata and selective asset routing enabled without changing production auth vars',()=>{
 const cfg=JSON.parse(read('wrangler.jsonc'));assert.equal(cfg.version_metadata.binding,'CF_VERSION_METADATA');
 for(const p of ['/owner-app*','/_owner-assets/*','/api/*','/'])assert(cfg.assets.run_worker_first.includes(p));
 assert.equal(cfg.keep_vars,true);assert(!Object.hasOwn(cfg,'vars'));assert.equal(cfg.previews.vars.CLOUD_AUTH_PHASE,'preview-readonly');
 assert.match(read('vercel-demo/owner-app.js'),/finally\{\s*if\(writing\)\{pendingNativeWrites--/);
});

test('version details are collapsed in the footer, with a hidden-by-default compact update shortcut',()=>{
 const html=read('vercel-demo/owner-app.html'),css=read('vercel-demo/owner-app.css');
 assert.match(html,/<button type="button" class="native-release-shortcut" id="native-release-shortcut" hidden disabled>/);
 assert.match(html,/<details class="native-release-tools" aria-label="系統版本"><summary>系統版本資訊<\/summary>/);
 assert(html.indexOf('<details class="native-release-tools"')>html.indexOf('<footer id="landing-footer">'));
 assert.equal((html.match(/id="native-release-reload"/g)||[]).length,1);
 assert.match(css,/\.native-release-tools summary\{/);
});
