'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const root=path.resolve(__dirname,'..');
const {command}=require('../src/service');
function ready(){
 const db=new DatabaseSync(':memory:');
 db.exec(fs.readFileSync(path.join(root,'db/schema.sql'),'utf8'));
 const actor={id:crypto.randomUUID(),username:'owner-demo',role:'owner',locations:[]};
 db.prepare("INSERT INTO users(id,username,display_name,role,password_salt,password_hash) VALUES(?,?,?,?,?,?)")
  .run(actor.id,actor.username,'虛構業主',actor.role,'salt','hash');
 return {db,actor};
}
const expectFail=(fn,status)=>assert.throws(fn,e=>e&&e.status===status);
test('local SQLite ingredient edit preserves SKU, rejects stale state and audits',()=>{
 const {db,actor}=ready();
 try{
  const id=command(db,actor,'ingredient.create',{sku:'TEST-A',name:'米',unit:'kg',min_stock:1}).id;
  const expected={sku:'TEST-A',name:'米',unit:'kg',min_stock:1};
  const data={id,expected,changes:{name:'白米',unit:'公斤',min_stock:2}};
  command(db,actor,'ingredient.update',data);
  const row=db.prepare('SELECT * FROM ingredients WHERE id=?').get(id);
  assert.deepEqual([row.sku,row.name,row.unit,row.min_stock],['TEST-A','白米','公斤',2]);
  expectFail(()=>command(db,actor,'ingredient.update',data),409);
  expectFail(()=>command(db,actor,'ingredient.update',{id,expected:{...expected,name:'白米',unit:'公斤',min_stock:2},changes:{sku:'BAD!',name:'米',unit:'kg',min_stock:1}}),400);
  const audit=db.prepare("SELECT action,detail FROM audit_logs WHERE entity_id=? AND action='ingredient.update'").all(id);
  assert.equal(audit.length,1);
  assert.equal(JSON.parse(audit[0].detail).after.name,'白米');
 }finally{db.close();}
});
test('local SQLite deactivates/reenables ingredient without deleting ledger; staff cannot mutate',()=>{
 const {db,actor}=ready();
 try{
  const store=command(db,actor,'location.create',{name:'總店'}).id;
  const ing=command(db,actor,'ingredient.create',{sku:'B',name:'茶',unit:'包',min_stock:0}).id;
  const move=crypto.randomUUID();
  db.prepare("INSERT INTO stock_moves(id,ingredient_id,location_id,qty_delta,move_type,note,actor_id) VALUES(?,?,?,?,?,?,?)")
   .run(move,ing,store,5,'purchase','保留歷史',actor.id);
  const before={sku:'B',name:'茶',unit:'包',min_stock:0};
  expectFail(()=>command(db,actor,'ingredient.update',{
   id:ing,expected:before,changes:{name:'茶',unit:'g',min_stock:0}
  }),409);
  assert.equal(db.prepare('SELECT unit FROM ingredients WHERE id=?').get(ing).unit,'包');
  const other=command(db,actor,'ingredient.create',{sku:'TAKEN',name:'其他',unit:'包',min_stock:0}).id;
  const update={id:ing,expected:before,changes:{...before,sku:'NEW-B'}};
  expectFail(()=>command(db,{...actor,role:'manager'},'ingredient.update',update),403);
  expectFail(()=>command(db,actor,'ingredient.update',{...update,changes:{...before,sku:'TAKEN'}}),409);
  command(db,actor,'ingredient.update',update);
  assert.equal(db.prepare('SELECT sku FROM ingredients WHERE id=?').get(ing).sku,'NEW-B');
  assert.equal(db.prepare('SELECT sku FROM ingredients WHERE id=?').get(other).sku,'TAKEN');
  assert.equal(db.prepare('SELECT ingredient_id FROM stock_moves WHERE id=?').get(move).ingredient_id,ing);
  const edits=db.prepare("SELECT detail FROM audit_logs WHERE action='ingredient.update' AND entity_id=?").all(ing);
  assert.equal(edits.length,1);
  assert.equal(JSON.parse(edits[0].detail).before.sku,'B');
  assert.equal(JSON.parse(edits[0].detail).after.sku,'NEW-B');
  expectFail(()=>command(db,actor,'ingredient.update',update),409);
  command(db,actor,'ingredient.active',{id:ing,expected_active:1,active:0});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM stock_moves WHERE id=?').get(move).n,1);
  expectFail(()=>command(db,{...actor,role:'staff'},'ingredient.active',{id:ing,expected_active:0,active:1}),403);
  expectFail(()=>command(db,actor,'ingredient.active',{id:ing,expected_active:1,active:0}),409);
  command(db,actor,'ingredient.active',{id:ing,expected_active:0,active:1});
  assert.equal(db.prepare('SELECT active FROM ingredients WHERE id=?').get(ing).active,1);
 }finally{db.close();}
});
test('local store edit, last-active guard and session revocation on deactivate',()=>{
 const {db,actor}=ready();
 try{
  const one=command(db,actor,'location.create',{name:'第一店'}).id;
  const two=command(db,actor,'location.create',{name:'第二店'}).id;
  const prior={name:'第一店'};
  command(db,actor,'location.update',{id:one,expected:prior,changes:{name:'新第一店'}});
  expectFail(()=>command(db,actor,'location.update',{id:one,expected:prior,changes:{name:'改壞的'}}),409);
  db.prepare('INSERT INTO user_locations(user_id,location_id) VALUES(?,?)').run(actor.id,two);
  db.prepare('INSERT INTO sessions(token_hash,csrf_token,user_id,expires_at) VALUES(?,?,?,?)')
   .run('synthetic-hash','synthetic-csrf',actor.id,'2099-01-01T00:00:00Z');
  command(db,actor,'location.active',{id:two,expected_active:1,active:0});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n,0);
  expectFail(()=>command(db,actor,'location.active',{id:one,expected_active:1,active:0}),409);
  command(db,actor,'location.update',{id:two,expected:{name:'第二店'},changes:{name:'停用中改名店'}});
  assert.equal(db.prepare('SELECT name FROM locations WHERE id=?').get(two).name,'停用中改名店');
  command(db,actor,'location.active',{id:two,expected_active:0,active:1});
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM locations').get().n,2);
  assert.equal(db.prepare('SELECT active FROM locations WHERE id=?').get(two).active,1);
 }finally{db.close();}
});
test('shared contract served in local/Vercel and demo never reuses real D1 authentication',()=>{
 const read=x=>fs.readFileSync(path.join(root,x),'utf8');
 const source=read('src/catalog-crud-contract.mjs');
 for(const target of ['public/catalog-crud-contract.mjs','vercel-demo/catalog-crud-contract.mjs'])
  assert.equal(read(target),source,'browser contract must match canonical source: '+target);
 for(const code of [read('public/app.js'),read('vercel-demo/app.js')]){
  assert.match(code,/ingredient\.update/);assert.match(code,/location\.update/);
  assert.match(code,/ingredient\.active/);assert.match(code,/location\.active/);
  assert.match(code,/import\('\/catalog-crud-contract\.mjs'\)/);
  assert.match(code,/expected_active/);
  assert.match(code,/ingredient.update','location.update'\]/);
 }
 assert.match(read('server.js'),/\/catalog-crud-contract\.mjs/);
 assert.match(read('vercel-demo/mock.js'),/await command\(body\.action/);
 assert.doesNotMatch(read('vercel-demo/owner-app.js'),/mock\.js|sessionStorage|localStorage/);
 const prodConfig=JSON.parse(read('wrangler.jsonc'));
 assert.equal(prodConfig.keep_vars,true);
 assert.equal(Object.hasOwn(prodConfig,'vars'),false);
});

test('Local stock.usage matches Native D1 three-place bounds and depletes fractional inventory',()=>{
 const {db,actor}=ready();
 try{
  const location=command(db,actor,'location.create',{name:'小數測試店'}).id;
  const ingredient=command(db,actor,'ingredient.create',{
    sku:'FRACTIONAL-01',name:'虛構小數食材',unit:'公斤',min_stock:0
  }).id;
  const data={location_id:location,ingredient_id:ingredient};
  command(db,actor,'stock.opening',{...data,qty:0.3,note:'虛構庫存'});
  assert.equal(command(db,actor,'stock.usage',{...data,qty:0.1}).id.length,36);
  assert.equal(command(db,actor,'stock.usage',{...data,qty:0.2}).id.length,36);
  const remaining=db.prepare('SELECT COALESCE(SUM(qty_delta),0) AS n FROM stock_moves WHERE ingredient_id=? AND location_id=?')
    .get(ingredient,location).n;
  assert(Math.abs(remaining)<1e-9);
  expectFail(()=>command(db,actor,'stock.usage',{...data,qty:0.001}),409);
  for(const qty of [0,-0.001,0.0001,1.2345,1000000.001,'not-a-number']){
   expectFail(()=>command(db,actor,'stock.usage',{...data,qty}),400);
  }
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM stock_moves WHERE ingredient_id=? AND move_type='usage'")
    .get(ingredient).n,2);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM audit_logs WHERE action='stock.usage'")
    .get().n,2);
 }finally{db.close();}
});

test('local Owner can preserve legacy SKU in edits; changed SKU still requires valid code and current snapshot',()=>{
 const {db,actor}=ready();
 try{
  const expected={sku:'舊 02',name:'飲料',unit:'箱',min_stock:1};
  const id=command(db,actor,'ingredient.create',expected).id;
  const changes={...expected,name:'雪碧',min_stock:2};
  command(db,actor,'ingredient.update',{id,expected,changes});
  assert.deepEqual({...db.prepare('SELECT sku,name,unit,min_stock FROM ingredients WHERE id=?').get(id)},changes);
  expectFail(()=>command(db,actor,'ingredient.update',{id,expected:changes,changes:{...changes,sku:'新 03'}}),400);
  const forged={...changes,sku:'偽造 舊碼'};
  expectFail(()=>command(db,actor,'ingredient.update',{id,expected:forged,changes:{...forged,min_stock:3}}),409);
  expectFail(()=>command(db,{...actor,role:'manager'},'ingredient.update',{id,expected:changes,changes:{...changes,sku:'NEW-02'}}),403);
  command(db,actor,'ingredient.update',{id,expected:changes,changes:{...changes,sku:'NEW-02'}});
  assert.equal(db.prepare('SELECT sku FROM ingredients WHERE id=?').get(id).sku,'NEW-02');
  const audits=db.prepare("SELECT detail FROM audit_logs WHERE entity_id=? AND action='ingredient.update'").all(id);
  assert.equal(audits.length,2);
  assert(audits.map(r=>JSON.parse(r.detail)).some(r=>r.before.sku==='舊 02'&&r.after.sku==='NEW-02'));
 }finally{db.close();}
});

test('Local and Demo ingredient forms have short labels, escaped hints and unchanged edit values',()=>{
 const vm=require('node:vm');
 for(const dir of ['public','vercel-demo']){
  const source=fs.readFileSync(path.join(root,dir,'app.js'),'utf8');
  const start=source.indexOf('function inputHtml(f)'),end=source.indexOf('\n}',start)+2;
  assert(start>=0&&end>start);
  const E=v=>String(v).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const context=vm.createContext({E});vm.runInContext(source.slice(start,end),context);
  const html=context.inputHtml({name:'sku',display:'食材代碼',type:'text',required:true,value:'舊 02',placeholder:'例如 SPRITE_01',hint:'規則 <安全>'});
  assert.match(html,/<label>食材代碼<input /);
  assert.match(html,/value="舊 02"/);assert.match(html,/placeholder="例如 SPRITE_01"/);
  assert.match(html,/aria-describedby="record-hint-sku"/);
  assert.match(html,/id="record-hint-sku">規則 &lt;安全&gt;<\/small>/);
  assert.doesNotMatch(context.inputHtml({name:'other',display:'其他',type:'text'}),/placeholder=|aria-describedby=|catalog-field-hint/);
  assert.match(source,/'ingredient.create':\{title:'新增食材',fields:\[field\('sku','食材代碼','text',true,\{placeholder:'例如 SPRITE_01',hint:'最多 40 字元；建議/);
  assert.match(source,/'ingredient.update':\{title:'編輯食材',fields:\[field\('sku','食材代碼','text',true,\{placeholder:'例如 SPRITE_01',hint:'新代碼限/);
  assert.match(fs.readFileSync(path.join(root,dir,'styles.css'),'utf8'),/\.catalog-field-hint\{/);
 }
});
