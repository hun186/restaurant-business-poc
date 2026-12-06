// Public presentation assets only. No authentication, D1 or mutation routing.
// Version namespace comes from the deployed Worker, never a request parameter.
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PREFIX='/_owner-assets/';
export const ownerAssetNames=Object.freeze([
 'owner-app.js','owner-app.css','order-batch-shared.css','native-owner-release-ui.mjs',
 'catalog-crud-contract.mjs','native-account-grant-display.mjs','native-account-management-ui.mjs',
 'native-evaluation-ui.mjs','native-leave-ui.mjs','native-order-batch-workspace-ui.mjs',
 'native-owner-audit-export.mjs','native-owner-audit-ui.mjs','native-owner-capability.mjs',
 'native-owner-display.mjs','native-owner-report.mjs','native-shift-ui.mjs','native-training-ui.mjs',
 'order-batch-presentation.js','stock-move-v4-contract.mjs','xlsx-lite.js'
]);
const ENTRY=['owner-app.css','order-batch-shared.css','owner-app.js','native-owner-release-ui.mjs'];
export function ownerRelease(env){
 const m=env?.CF_VERSION_METADATA;
 const version=typeof m?.id==='string'&&ID.test(m.id)?m.id.toLowerCase():null;
 const created=version&&typeof m?.timestamp==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(m.timestamp)&&Number.isFinite(Date.parse(m.timestamp))
  ?new Date(m.timestamp).toISOString():null;
 return {version_id:version,created_at:created};
}
const cacheHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function message(code,status,extra={}){
 return new Response(JSON.stringify({code}),{status,headers:{...cacheHeaders,'Content-Type':'application/json; charset=utf-8',...extra}});
}
export function ownerReleaseRoute(pathname){
 return pathname==='/api/ui-version'||pathname==='/owner-app'||pathname==='/owner-app.html'||
  pathname.startsWith(PREFIX)||ownerAssetNames.includes(pathname.slice(1))&&pathname.startsWith('/');
}
export async function serveOwnerRelease(request,env){
 const url=new URL(request.url),pathname=url.pathname,method=request.method;
 if(method!=='GET'&&method!=='HEAD')return message('METHOD_NOT_ALLOWED',405,{Allow:'GET, HEAD'});
 const head=method==='HEAD',version=ownerRelease(env),token=version.version_id??'local';
 if(pathname==='/api/ui-version')return new Response(head?null:JSON.stringify(version),{headers:{...cacheHeaders,'Content-Type':'application/json; charset=utf-8'}});
 if(pathname==='/owner-app.html')return new Response(null,{status:302,headers:{...cacheHeaders,Location:'/owner-app'}});
 let file=pathname.slice(1),versioned=false;
 if(pathname.startsWith(PREFIX)){
  const parts=pathname.slice(PREFIX.length).split('/');
  if(parts.length!==2||!ownerAssetNames.includes(parts[1]))return message('ASSET_NOT_FOUND',404);
  if(parts[0]!==token)return message('UI_VERSION_CHANGED',409);
  file=parts[1];versioned=true;
 }
 const html=pathname==='/owner-app';
 if(!html&&!ownerAssetNames.includes(file))return message('ASSET_NOT_FOUND',404);
 // Always retrieve a complete current asset; do not forward cookies, Range,
 // conditional headers, user-controlled paths, or the version query to ASSETS.
 const asset=new URL(html?'/owner-app':'/'+file,url.origin);
 const r=await env.ASSETS.fetch(new Request(asset,{method:'GET'}));
 if(r.status!==200)return message('ASSET_UNAVAILABLE',r.status===404?404:503);
 const headers=new Headers(r.headers);
 for(const key of ['content-length','content-encoding','etag','last-modified','set-cookie','location','content-range','accept-ranges'])headers.delete(key);
 headers.set('X-Content-Type-Options','nosniff');
 headers.set('Cache-Control',versioned&&version.version_id?'public, max-age=31536000, immutable':'no-store');
 if(html){
  if(!/^text\/html(?:;|$)/i.test(headers.get('content-type')||''))return message('ASSET_UNAVAILABLE',503);
  let body=await r.text();
  for(const name of ENTRY){
   const attr=(name.endsWith('.css')?'href':'src')+'="/'+name+'"';
   if(body.split(attr).length!==2)return message('UI_TEMPLATE_MISMATCH',503);
   body=body.replace(attr,attr.replace('/'+name,PREFIX+token+'/'+name));
  }
  return new Response(head?null:body,{status:200,headers});
 }
 const mime=headers.get('content-type')||'';
 if(file.endsWith('.css')?!/^text\/css(?:;|$)/i.test(mime):!/^(?:text|application)\/javascript(?:;|$)/i.test(mime))return message('ASSET_UNAVAILABLE',503);
 return new Response(head?null:r.body,{status:200,headers});
}
