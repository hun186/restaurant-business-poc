// No automatic reload: an authenticated user may be editing or awaiting a receipt.
const ID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function loadedOwnerVersion(url){
 try{
  const m=new URL(url).pathname.match(/^\/_owner-assets\/([^/]+)\/native-owner-release-ui\.mjs$/);
  return m&&ID.test(m[1])?m[1].toLowerCase():null;
 }catch{return null;}
}
export function validOwnerRelease(x){
 return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')==='created_at,version_id'&&
  (x.version_id===null||typeof x.version_id==='string'&&ID.test(x.version_id))&&
  (x.created_at===null||typeof x.created_at==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(x.created_at)&&Number.isFinite(Date.parse(x.created_at)));
}
export function installOwnerRelease({doc,win,fetchImpl,loadedUrl}){
 const status=doc.getElementById('native-release-status'),button=doc.getElementById('native-release-reload');
 const shortcut=doc.getElementById('native-release-shortcut');
 if(!status||!button)return;
 const loaded=loadedOwnerVersion(loadedUrl);let latest=null,active=false;
 const label=loaded?'目前版本 '+loaded.slice(0,8):'目前版本未識別';
 status.textContent=label;button.disabled=false;
 const showUpdate=available=>{if(shortcut){shortcut.hidden=!available;shortcut.disabled=!available;}};
 showUpdate(false);
 const check=async()=>{
  if(active)return;active=true;
  try{
   const r=await fetchImpl('/api/ui-version',{method:'GET',mode:'same-origin',credentials:'omit',cache:'no-store',redirect:'error',headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)});
   if(!r.ok||!/^application\/json(?:;|$)/i.test(r.headers.get('content-type')||''))throw Error('VERSION_RESPONSE');
   const x=await r.json();if(!validOwnerRelease(x))throw Error('VERSION_RESPONSE');
   latest=x.version_id?.toLowerCase()??null;
   showUpdate(!!latest&&!!loaded&&latest!==loaded);
   if(latest&&latest!==loaded)status.textContent=label+' · 有新版 '+latest.slice(0,8)+'，請完成目前操作後更新';
   else if(loaded&&latest===loaded&&x.created_at)status.textContent=label+' · 版本建立 '+new Date(x.created_at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+'（台灣時間）';
   else status.textContent=label+' · 版本資訊未提供';
  }catch{latest=null;showUpdate(false);status.textContent=label+' · 暫時無法確認新版';}
  finally{active=false;}
 };
 const reload=()=>{
  if(Number(button.getAttribute('data-write-pending')||0)>0||doc.querySelector('dialog[open]')){
   win.alert('目前仍有交易或操作視窗，請先完成並確認結果，再更新版本。');return;
  }
  if(!win.confirm('重新載入會清除尚未送出的表單。請先確認叫貨／驗收結果，若結果不確定請先查詢紀錄，勿重送。確定重新載入？'))return;
  const target=new URL('/owner-app',win.location.origin);
  target.searchParams.set('reload',String(Date.now()));
  if(latest)target.searchParams.set('v',latest);
  win.location.replace(target.href);
 };
 button.addEventListener('click',reload);
 shortcut?.addEventListener('click',()=>{if(!shortcut.hidden&&!shortcut.disabled)reload();});
 win.addEventListener('pageshow',()=>{void check();});
 doc.addEventListener('visibilitychange',()=>{if(doc.visibilityState==='visible')void check();});
 void check();
 return {check};
}
if(typeof document!=='undefined'&&typeof window!=='undefined')
 installOwnerRelease({doc:document,win:window,fetchImpl:globalThis.fetch,loadedUrl:import.meta.url});
