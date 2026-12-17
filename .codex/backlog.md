# Backlog

> 2026-12-17｜#308 main 3f86b66 已部署，主線 5/5、1513/1513，Active Worker 100% 同版（50011658361）、公開唯讀 PASS（50011658563）。依使用者實站回饋，新增／編輯食材表單分離短欄名、輸入範例及 SKU 格式輔助文字，三版同步；Native 保留既有英數 _ - . 規則，Local/Demo 建立允許舊格式故只作建議，真正改碼規則不變。新增可存取提示關聯與前端回歸測試；無後端／Schema／Gate／營運資料變更。待完整 CI、正式 Review 及實機驗收。

> 2026-12-17｜#307 供應商下拉定位修正已合併 main a856c40，候選 CI 5/5 與 Codex clean；主線部署驗證另查。依使用者回饋新增版本資訊低干擾 UI 候選：詳細版本及手動更新移至頁尾預設摺疊；只有確知新版時，原服務狀態列才顯示小型更新按鈕；保留 pending write、dialog、確認及 no-auto-reload 防護。未變更資料／API／Gate，待候選 CI 與正式 Review。

> 2026-12-17｜#306 正式 main 096bbe4，CI 5/5、1511/1511、Codex clean、Cloudflare Active Build 100% 與 main 相符（50006572035），公開唯讀驗證 50006571939 PASS。使用者實站回報供應商清單展開使 Flex 表單欄位底部對齊而上移；本次候選僅共用 UI 定位修正，以 label 作 anchor、清單 absolute 向下浮動，不改後端、資料、Gate 或排序。隔離 Chromium 合成樣式配置 12/12（1280/760/390/320 × panel/grid/batch），非完整三版或真實登入 UAT；待 Hosted CI、正式 Review、合併授權及實機驗收。

> 2026-12-17｜#306 初次整合 CI 5/5 PASS，Codex P2 #4958854136 指出舊 SKU 相容性；定向修正只限制實際變更的新代碼，新增共用契約及本機持久化回歸測試，待新 HEAD CI／獨立複審。未合併、未部署。

> 2026-12-17｜整合 #304/#305：保留雙方候選及歷史；#304 Hosted CI 5/5，#305 原候選 1/5（兩項回歸），本整合修正後重新完整驗收，待正式獨立 Review 與發布閘門。

> 2026-12-17｜食材代碼可編候選：Owner 可修改 SKU，內部 id、歷史關聯、計量單位限制、原有 Gate、權限、CAS 與原子稽核不變；三版同步，舊請求省略 SKU 相容；新增重複、非 Owner、歷史保全及稽核測試。待 npm run check、Hosted CI、正式 Code Review 及現場驗收；未合併、未部署、未寫 Production D1。

> 2026-12-17｜供應商關鍵字搜尋（獨立候選）：三版共用可輸入、可篩選、可鍵盤選取的下拉元件，套用單品項、多品項、歷史進價及有供應商欄位的驗收表單；同門市、同食材優先，去重，允許手動輸入。資料限既有已授權可見歷史及原有進價推薦，不保證完整歷史（原 API 可能限制 500 筆，選單最多 40 家）；無新 API／Schema／Gate，未部署或寫正式資料。待完整 Hosted CI、正式 Review 及手機 UAT；與 #304 獨立分支，合併需重驗共用檔案。

> **2026-12-06｜#294/#284 後續交付（程式完成，現場待驗）**：#295–#300 已合併；功能 main `ebc4da7927171b9fb859a8f49ee61e2cd3835c9a`、Main Verify #47541107840 5/5 PASS。後續不再拆 UI 小 PR；依 `docs/Cloudflare-Native-Order-Batch-Release-Handoff.md` 完成版本/備份/回復核對、隔離 D1 及三版完整 PC/mobile UAT，證明操作一致性及 Native 安全契約。正式部署、Gate 變更、真實 D1 寫入另需明確授權。既有 #34/#46/#31 限制保留；不將 CI 或元件測試視為現場結案。

> **2026-11-20 #212/#176 D1 Stock-v4 versioned migration ledger fix (PR pending)**: Existing v4 encrypted operational backup verifier from #239 expected 2 D1 migration records, but a correctly versioned 0004 migration adds a third record. This fixes offline v4 acceptance to require **exact** id=3/name=0004_stock_move_kinds.sql (while retaining cloud_schema_contract=3 and unchanged v3 2-record legacy), checks byte-identical v4 SQL in isolated non-active opt-in candidate folder against Local/D1 proposals, and rejects v4 markers without migration receipt / v3 claiming v4 / forged ledger. Synthetic full-history conservation, rollback and AES archive tests. Does NOT place SQL in active cloudflare/migrations, run migrations, touch Production D1, Gate/Secret, or deploy. Operator D1 restore/remote transaction verification and release authorization still separate.


> **2026-11-20 Issue #212 Native public stock release Gate observability (PR pending)**: Extend existing read-only `/api/native/status` with `stock_v4_gate_enabled` (scrap/adjust Gate) and `supplier_return_gate_enabled` (independent Return Gate), strictly booleans computed from Native login+explicit Gate values; no D1 read, secrets, runtime mutation, deployment, or operator Gate changes. Fields do NOT mean D1 v4 schema ready; authenticated stock capability and actual POST still validate identity/schema/store. Synthetic default-OFF, independent and disabled-login regressions. Latest HEAD 5/5 CI and formal Codex review required.


> **2026-11-20 Issue #212 / #176 D1 operational encrypted backup stock v4 compatibility (PR pending)**: The current Production D1 operational SQL replay only recognizes the original v3 `stock_moves` table. This change accepts a *separately operator-migrated* Stock v4 ledger in the **operational encrypted backup mode only** after strict `stock_move_kind_contract` marker and exact reviewed stock_moves/index DDL validation against independently constructed in-memory schema; existing D1 `cloud_schema_contract=3` and 2 recorded migration names remain mandatory. Reports `stock_ledger_version` 3/4 separately from D1 `schema_version=3`, verifies both encrypted copies. Legacy initial-only backup still rejects v4. Synthetic corrupted-schema and AES-GCM verification tests; no Production D1 migration/export, no Gate/Secrets/Worker/deployment changes. Separate operator copy+restore UAT and approval still required.


> **2026-11-20 Issue #212 Native D1 historical received PO search (PR pending)**: Native Owner v4 supplier-return UI previously used the recent 500 `/api/data?entity=purchase_orders` rows; older valid receipts were unselectable. New authenticated read-only `GET /api/stock/receipts` looks up all received PO records by store, ingredient and bounded PO-number substring, with Store/Manager scope, D1 v3+v4 marker and independent Return Gate, max 50 results, no write; Owner form uses deliberate search with stale-response and store-change fences, no cache-limited fallback. Synthetic >520 PO regression and security cases. Production D1, Gate and Worker untouched; latest HEAD CI/Codex gate required, then separate operator approval and real UAT.


> **2026-11-20 #212 offline Local stock v4 clone migration rehearsal (PR pending)**: New CLI accepts a named verified offline SQLite backup plus independently recorded SHA256, copies source raw bytes into access-protected ephemeral files and executes v3 preflight → BEGIN IMMEDIATE proposed 0004 only on clone → exact all-row postflight while version is 3 → transactional user_version=4 → full v4 schema/fingerprint → independent reopen+verify. Both disposable copies removed, source never opened by SQLite; no automatic migration, no live DB, Cloudflare D1, secret, Gate, or deployment changes. Synthetic negative/failure CI. The next real release step still needs separately approved backup/restore, operator migration and Owner UAT.


> **2026-11-20 Issue #212 Local Owner stock v4 forms (PR pending)**: Authenticated read-only `/api/stock/v4-capability` enables Owner/Manager stock buttons only when independent default-OFF Local Gate plus v4 marker is ready; staff/Gate OFF cannot see actions. Local stock page includes received-PO-bound supplier return, scrap, signed adjustment; 0.001 precision only for v4 fields; crypto UUID, explicit confirmation, one-shot submission/no automatic retry. Synthetic HTTP+VM tests, no real DB migration/Gate/deploy. Exact HEAD CI 5/5 plus formal Codex zero Findings required. #235 merged main a2a853be, no Local live UAT yet.

> **2026-11-19 Issue #212 Local SQLite stock v4 backend (PR #235, pending CI/Codex)**: Separate default-OFF LOCAL_STOCK_V4_WRITE_GATE and already verified operator-migrated schema4 required. Actual synchronous Local authenticated command supports scrap, signed adjustment, received-PO supplier return with exact UUID replay guard, current role/session/CSRF/store, historical 0.001 precision/current stock, original purchase record and return cap, immutable paired stock/audit in the same transaction with rollback on audit error. Disposable :memory: tests only. No automatic v4 migration, no Gate activation or production DB, and no Local browser forms in this PR. Exact HEAD CI 5/5 plus formal Codex completed no findings and unresolved threads required.

> **2026-11-19 Issue #212 Local SQLite v4 verified startup and backup (PR awaiting CI/Codex)**: On operator-migrated v4 only, strict DDL/table/index/marker matching against disposable memory v4 canonical schema; fail closed for partial/unknown versions, preserve v1-v3 migration path. Operational backup source **and independent snapshot** now verify v3/v4 by actual recorded version; synthetic VACUUM INTO copy and fingerprint tests ensure backup continuity. No auto v4 migration, no Local v4 mutation handler, no real store SQLite/Production D1 write. Requires latest HEAD Hosted CI 5/5, formal Codex 0 findings and no open threads before merge.

> **2026-11-19 Issue #212 Vercel Demo fake stock v4 parity (PR pending)**: Public *synthetic browser only* stock.scrap, signed stock.adjust and received-PO stock.supplier_return; strict 0.001 precision/no negative stock/required reason, original receipt movement + cumulative returns, append-only fake ledger and audit. Demo stock page has three modal actions; fake IDs intentionally differ from Production UUIDs and use a separate pure planner. A new fake received PO/ledger seed enables immediate demonstration, older sessions may reset. New isolated VM tests and SHA256 pins. Does not enable Cloudflare v4 schema/Gates or touch real Local SQLite/Production D1. Formal latest HEAD Hosted CI 5/5, Codex 0 unresolved and clean main needed prior to code merge; Local persisted SQLite v4 and live UAT pending.

> **2026-11-19 Issue #212 Native Owner v4 UI (stacked PR, NOT production release)**: Authenticated read-only `/api/stock/capability` only advertises independent stock.scrap/stock.adjust and supplier-return write availability to Owner/Manager after checking Gate plus v4 marker. Owner stock page uses true D1 store/ingredient/received-PO rows and shared v4 payload validator, shows appropriate form fields, refuses unsafe retries, preserves existing stock.usage separation and readonly history. New synthetic Worker/SQLite capability regression and exact SHA256 pins. No D1 migration, Gate enabling, deployment, Production UAT or Store write. Stacked on supplier-return backend PR #231; do not merge until base settles, latest HEAD Hosted 5/5, formal Codex Review zero findings, clean merge.

> **2026-11-19 Issue #212 Native supplier-return backend (PR pending)**: New Gate-OFF `/api/stock/return` endpoint for exact received-PO supplier return, Owner/Manager Session+CSRF+store, v4 schema marker, reviewed in-transaction receipt/returned-cap/available-stock/precision checks and append-only matched audit with atomic rollback sentinel. Synthetic Worker+SQLite tests and pinned SHA256 updated. No remote D1 v4 migration, Gate activation, deployment, Local/Demo parity, Owner UI or real operator UAT. PR requires exact HEAD Hosted CI 5/5, formal Codex Review completed zero findings, clean merge. If checks fail, do not merge; issue remains open.

> **2026-11-19 Issue #212 Native D1 stock.scrap/stock.adjust integration (PR pending)**: Adds separate default-OFF stock v4 endpoint, backend Owner/Manager+scope+Session/CSRF, idempotency, v4 schema marker and atomic D1 ledger/audit batch guard; synthetic Worker/SQLite tests cover denial, rollback and late auth/stock races. No production v4 migration, Gate enabling, real D1 writes or supplier return action. Must complete latest HEAD 5/5 Hosted CI, formal Codex zero findings and clean merge before code-only merge. Operator must separately approve Scratch D1 then Production v4 migration and Gate UAT; not ready for use.

> **2026-11-19 Issue #212 / atomic snapshot (PR under review)**: Adds a single bounded parameterized SELECT across stock_moves and audit_logs for future supplier-return reconciliation, with strict offline row-shape checking, immutable no-retry results, SQLite :memory: tests, and closed SHA256 pins. This replaces the two-query consistency limitation in a *proposal*, not any live route. No schema migration, Production D1, Worker import, remotely executed SELECT, Gate or operational UAT. Require exact HEAD Hosted CI 5/5, formal Codex Review 0 unresolved and clean merge; future authorized D1 adapter, Scratch D1 and v4 release remain separate.

> **2026-11-19 Current Focus｜Issue #212 supplier-return read-only reconciliation SELECT plan（本分支待 Hosted CI／Codex）**：繼已合併 #227 的不確定 D1 回傳安全比對，新增 **不執行 SQL** 的 `src/stock-v4-d1-return-reconcile-select.mjs` 固定欄位與參數化、單一 request ID、每表最多兩筆結果的 stock_moves/audit_logs SELECT proposal；離線 `:memory:` SQLite 測試與 #227 比對函式銜接，空值、單邊紀錄、重複 Audit 一律不可重送，附文件與 SHA256 Pin。**尚未跑 Hosted CI/正式 Codex、尚未 Merge**；未執行遠端查詢、Cloudflare Production D1/v4 Migration/Gate 或 SQL Write。真實使用前仍需同一一致快照、Owner scope/query authorization、Scratch D1/備份/正式 release 核准。

> **2026-11-19 Current Focus｜Issue #212 supplier-return ambiguous-result read-only snapshot reconciliation（本分支 PR 待 CI／Codex）**：銜接已合併 #224（D1-shaped synthetic batch SQL proposal）及 #225（純批次結果 guard），新增不連接資料庫的 `src/stock-v4-d1-return-reconcile.mjs`：對一個退貨 request ID 同時比對 stock_moves 與 audit_logs 的完整匹配、完全缺席或不一致，全部結果均 `safe_to_retry=false`，不能將快照觀察當成 remote commit。補 malformed/partial/duplicate/actor/qty/receipt/accessor 測試、正式 Worker import 隔離及 SHA256 Pin。**尚未驗證 Hosted CI、正式 Codex Review 或 Merge**；不啟用 v4 migration／Production D1／任何 Gate，也沒有執行遠端 Query/Write。後續須獨立受控 Scratch D1／consistent snapshot、備份／遷移與 Owner 正式放行。

> **2026-11-15 Current Focus｜Local SQLite role no-op Session safety (CI/Review pending)**：隔離修復本機 `user.role` 當角色沒有改變時仍撤銷員工登入工作階段、留下誤導性的 `user.role` 稽核。相同角色現在回 HTTP 409、無資料異動、無 Session 撤銷；有效員工→主管變更仍保留既有交易稽核及 Session 撤銷。以 disposable SQLite regression 驗證，更新 Reviewed SHA256。此工作不修改 Cloudflare Worker、Production D1、Role/Admin Gates 或部署；只在最新 HEAD Hosted CI、正式 Codex Review、Clean Merge Gate 通過後可合併。PR #185 仍為獨立 Draft/Release HOLD，禁止誤認有正式角色寫入授權。


> **2026-11-13 Current Focus | PR #178 配置契約回歸修正（新 HEAD CI／Review 待驗）**：Production `wrangler.jsonc` 設定 `keep_vars:true`，不在版控寫死 `CLOUD_AUTH_PHASE`；同 PR 補齊 G0 GET-only 守衛、Owner/業務/內部 admin 的 fail-closed 合成測及閉鎖 SHA256。最初 HEAD Hosted 測試 823 項中 17 項失敗；已提交修正但尚待最新 HEAD CI 與正式 Codex 複審。PR 保持 Draft，Codex P1/P2 findings 尚待驗證修復後才能處理 Thread。這項設定變更可能使後續正式部署沿用 Dashboard 先前的登入／寫入 Gate 值，**未經人工確認全部七個 Gate 的實值、D1/Secret、備份及 Live UAT，不得自動 Merge 或宣告正式可用**。本分支沒有執行 Cloudflare、D1、Owner 登入或密碼重設。

> **2026-11-10 最新｜Production Owner 唯讀驗證失敗分級（本 PR 待 CI/Review）**：操作員實機 GitHub Workflow #42742857454 在 main `b8fe14305ef4ff2dd530a005f5a0e6ebc0c8e8e0` 對固定 Production D1 執行四組唯讀查詢，SHA256／固定目標設定／Wrangler 安裝均通過，但 `cloudflare-prod-owner-readonly.mjs inspect` 僅輸出 `E_PRODUCTION_OWNER_READONLY`，Owner0/1、D1 完整性仍未知。補精確且固定白名單的 `stage` 錯誤碼（格式／完整性／Schema／Owner 狀態等），任何異常 Exit 1、無敏感值、無寫入／部署／Release Gate 修改。新增負向合成測及 SHA256 pin，待 Hosted CI 5/5 + 正式 Codex Review + clean gate 才可合併。下次操作員僅重跑 **Production D1 Owner readiness 唯讀 Action**，不可建立 Owner、重跑 migration 或開放 Login/5 Write Gates。


> **2026-11-10 Current Focus｜Phase 4B-Dev Native Owner 舊 Session 非同步寫入競態防護（本 PR CI/Codex 待驗）**：#163 已 Squash Merge main `c9e2e6812b5bb596ef8201981f07bdf18818e380`，main Postmerge Verify #42729177787 completed/success 5/5。使用者暫時無法操作電腦，先處理不依賴實機的合成驗證：正式 `owner-app.js` 對工作、叫貨、盤點、維修、主檔的所有 POST 引入 authEpoch/CSRF 回應身分比對，以及舊畫面 revision 禁止送新操作，阻止登出／重登後遲到的 401 或成功回應破壞新 Session 的 UI；新增直接執行原生函式的 VM 延遲回應測試。不改 Worker/Schema/Gate/Secret/D1、正式帳密或部署。最新 PR HEAD Hosted 5/5 + Formal Codex Review + Clean Gate 才可合併；Phase 4B 真實桌機／手機 Owner、登出 Session、活躍版本 UAT 仍留 Issue #153，絕不可把合成 PASS 當實機 UAT。


> **2026-11-10 Phase 4A Current Focus｜三平台食材／門市 CRUD 行為一致性（PR CI/正式 Review 待驗）**：已合併 #161/#162，主線 Verify #42726379418 success。實際確認 Vercel Demo `location.update` 錯誤拒絕停用門市更名；Demo `location.create`／`ingredient.create` 未完整執行共用欄位契約、未拒絕重名／重 SKU。本 PR 修復並用真實 Node VM Mock API、SQLite、D1 adapter 合成測驗證；保留歷史、不更動正式 Owner RBAC、Cloudflare Worker/Gate、Schema、秘密、部署或實際營運資料。預設 Production Gate OFF。Phase 4B：受控 Owner Desktop／Mobile 真實 Session／Gate／Asset UAT 與版本核對；無業主授權不開 Gate。每個 PR 必須最新 SHA Hosted CI、Codex Review Completed、Clean Gate 後才能 Merge。


> **2026-11-10 Current Focus｜Phase 3B Native Owner D1 主檔操作 UI（最新 HEAD Review/CI 待查）**：PR #161 已 Squash Merge main `4c0f33e7b6bcfa63a0c7d44de2a5863bdf618cd3`，最新 HEAD CI 5/5、正式 Codex completed/0 Finding，Phase 3A backend 已在 main。本分支只改正式 `vercel-demo/owner-app.js`/CSS，Owner-only 且 Catalog Write Gate true 才顯示真實 D1 編輯／停用／恢復按鈕，沿用原始資料 CAS、同源 Session/CSRF、明確危險操作確認及登入/導航 revision 防重入；不假裝 Demo，Gate/Vars/Secret/D1 Schema/Production 均不動。待 Hosted 最新 HEAD 5/5 + 正式 Codex Review + Clean Gate 才 Merge。之後 Phase4 跨平台驗證與正式 Owner UAT 才能視為可營運。


> **2026-11-10 Current Focus｜Cloudflare D1 CRUD Phase 3A（Hosted CI／正式 Codex 待驗）**：已合併 #159/#160；本分支新增 Owner-only、Gate 鎖定的食材與門市 Update / Active CAS，包含歷史單位參照防護、待辦叫貨／盤點、最後啟用門市、原子稽核及停用門市 Session 撤銷，補 synthetic regression 與 SHA256 Pin。不更動 Production Gate/Vars/Secrets、D1 Schema 或正式資料。**下一階段**需 Native Owner UI 編輯／停用接線及實機 UAT；未完成最新 HEAD Hosted CI、正式 Codex Review、Clean Gate 前不可合併，也不得視為正式 D1 已上線。


> **2026-11-09 Current Focus｜正式 Owner 表單 label 與控制項修正（PR 待 Hosted CI/Codex）**：PR #157 已 Squash Merge 主線 `3ec68a3506bca5c53e30956ceddc295b2c94db22`，補齊已載入資料本機分頁。接著發現正式 D1 新增門市／食材、工作、叫貨、盤點、維修表單的可見 label 與控制項被當成相鄰 flex items，易產生錯位且缺少語意關聯。本次以共用 labeledField 將 input/select/textarea 內嵌於 label，補靜態回歸、CSS 與閉鎖 SHA；不改 API/Worker/Cloudflare Gate/D1。正式 Owner UAT、資產版本與 Session 撤銷仍待實機。未完成 HEAD Hosted 5/5、正式 Codex Review、Clean Gate 前不可稱已合併。


> **2026-11-09 Current Focus｜Native Owner 已載入資料分頁（開發／PR CI-Codex 待驗）**：以已合併 #156 的 main `239e8da8ea345b5b5555e4ad2ef1f971162e0480` 為起點，獨立 PR 新增九種中文清單共用的 25／50／100 筆本機分頁、搜尋歸零、空結果與頁邊界合成測試。資料仍限制最多 500 筆、只針對已授權且載入的資料；不新增後端查詢／寫入，不改 Worker、Cloudflare、D1、Secret 或 Gate。正式 Owner 視覺／Session UAT 尚未完成；CI、正式 Codex Review、Clean Gate 未確認前不能稱已合併或發布。


> **2026-11-08 NEXT｜Public Owner assets one-click read-only check (PR pending CI/Codex)**: Following #155 Main squash `85be34228f9877934cee5ba519b5eb5dab21c979` (postmerge Hosted 5/5 and Workers Build pass), add Windows PowerShell 5.1 + BAT synthetic-safe GET-only public attestation. Check exact four Owner asset files against local checkout SHA256 with CRLF normalization and check native status demo/login false/five business gates false, no cookies/tokens/POST/D1. This is not active Worker Git SHA, real Owner Login/Logout UAT, responsive browser acceptance or production release. Latest HEAD Hosted 5/5, formal Codex 0 Findings and clean gate before merge; real remote execution by operator only.


> **2026-11-08 NEXT｜Native Owner D1 readable tables (PR pending Hosted CI/Codex)**: Main #154 merged 8403612803a6e81253a325821771455a7fb1175b. New front-end only: nine entity-specific Chinese column allowlists, stock threshold warning from actual D1 ledger values, status translation and scoped, in-page search of up to 500 already loaded items. No new API/schema/DB/Worker, no Cloudflare Vars/Secrets, native login or business writes, no fake Demo; Owner real-browser UAT, active Cloudflare version and session-revoke test remain pending. Do not merge until latest HEAD CI, completed formal Codex Review, resolved findings and clean gate.


> **2026-11-08 Issue #153｜Native Owner UI parity PR (pending)**: Desktop/mobile sidebar navigation, brand topbar, role/identity, status/empty state and disabled-gate disclosure are being updated only in native Owner static assets. No Demo mock, storage spoofing, API/Worker/Schema change or production setting. Must verify hosted HEAD CI, formal Codex review, Cloudflare release config/Vars safety and real browser/login UAT before delivery; do not claim production deploy or UAT.



> **2026-11-03 NEXT｜Share dormant admin v1 path-only rule (new PR pending Hosted CI/Codex)**: Following #122 Squash Merge main `6c1745521e69d87a0b8034868105374335a40a34`, both dormant decoder and synthetic Owner preflight now call `validAdminPathV1` to prevent future route divergence. Reject alternate path/query/fragment and URL username/password; preserve HTTPS/Origin's own 403 rejection semantics. Synthetic tests prove malformed userinfo is refused before body/quota/D1 and release contract explains URL normalization caveat. No actual admin endpoint, Worker import, backend quota, Production D1 write, Owner or Restore. Require own latest HEAD Hosted CI/Codex zero unresolved + clean gate; Vercel Preview remains disabled.


> **2026-11-03 NEXT｜Native admin early unusable-body guard (PR pending Hosted CI/Codex)**: Main after #121 merged `54135d5de67bffd0e9b3f8ff288a94c508752083`. Dormant Owner preflight now refuses null, already consumed, locked or throwing body interfaces before the preauth quota and D1 identity lookup; never reads payload, stays limited to synthetic checks. Add no-DB/no-quota regression, update pinned SHA256/docs. Does not approve live quota, Worker admin API, production Auth, Cloudflare/D1 writes, Owner enrollment or Restore; formal HEAD CI/Review/Clean required.


> **2026-11-03 NEXT｜Native admin decoder malformed stream/header fail closed (PR pending CI/Codex)**: Based on merged #120 main `ef6869a45396497b3810ca84055445eeafffa343`, harden internal request parsing so throwing Origin/Content-Length getter, request body/getReader, malformed stream chunk or cancel/release cleanup return generic input error without uncaught secrets/diagnostics. Add isolated synthetic tests; maintain SHA256 pins, production Worker import isolation and release contract. This does not enable public admin API, quota backend, D1 write, Owner enrollment or Restore; 5-PR-per-round upper bound authorized, but every Merge requires verified latest HEAD Hosted CI, completed formal Codex review, clean gate.


> **2026-11-03 NEXT｜External atomic quota adapter (PR under Hosted CI/Codex review)**: At prior main `a4b20e04d04dd2840afed5d1434c48c70d47b256` (#119 postmerge Verify #41618866274 5/5 PASS), add an internal-only `createExternalNativeAdminQuotaV1` contract. Reject malformed scopes/actor IDs/extra fields/aborted signals/nonboolean backend results, pass only reviewed fields to injected `consumeAtomic`, test fail-closed behavior and preserve Worker import isolation. There is NO production quota implementation, trusted preauth source key, Cloudflare binding, D1 write, Owner action or new admin API. Vercel Preview Deployments disabled by previous settings request; merge-only Production build policy. New PR requires latest HEAD Hosted CI, Codex completed with no findings, clean mergeability.


> **2026-11-03 NEXT｜Native admin shared header contract, new PR (Hosted CI/Codex pending)**: main verified at `6d42fe0199979946a7941c4ccb25dc21992693f6` (#118 merged, Main Verify #41614828595 5/5 PASS). This isolated change unifies the dormant bounded decoder and Owner/quota admission behind one fail-closed `validAdminBodyHeadersV1` policy for Content-Type, Content-Encoding and canonical declared Content-Length; synthetic regression proves malformed headers produce no body consumption, quota or D1 queries. No public Worker import, production account API, Cloudflare setting, Production D1 mutation or Restore. Requires new HEAD Hosted CI and formal Codex Review before merge. **Vercel policy**: earlier project setting request disabled Preview Deployments; preserve only main-merge production updates, do not assume the Vercel response verified persisted field or any remote deployment.


> **2026-11-03 Dormant native admin cheap header envelope (new PR; CI/Codex pending)**: #117 Squash Merged main `7b5b9560588d3ec4c1c59b48f38c739cc4fb00c2`; postmerge Verify #41613772440 succeeded 5/5. The new synthetic-only admission revision validates Content-Type JSON/optional UTF-8 charset, rejects any Content-Encoding and malformed/oversized declared Content-Length **before** quota or D1 read. It imports the parser's shared 2048-byte constant and adds malformed-header zero-side-effect tests. This is not body-size proof or an HTTP route. Public Worker remains 503, Production Auth disabled and Preview OFF; no Cloudflare or D1 writes. Latest HEAD Hosted CI and formal Codex Review are required before merge.


> **2026-11-03 Exact v1 admin route guard (new PR; CI/Codex pending)**: #116 was Squash Merged as main `bb0826a7e4e82305d9eb2c7ded4e3cdfb6261c20`, and postmerge Main Verify #41612626525 passed 5/5. This isolated PR requires exact `/api/admin/account` (no query, fragment, trailing slash or encoded alias) in both synthetic request parsing and Owner admission; off-contract URLs reject before body/quota/D1. No public route or Worker import, Cloudflare deploy config or D1 write. New HEAD Hosted CI and formal Codex Review remain mandatory before merge.


> **2026-11-03 Dormant admission watchdog (new isolated PR; CI/Codex pending)**: #115 is already merged at main \`a351d180d10b87cb84e4031623a88a1af4e4b280\` with main Verify 5/5 PASS. This branch bounds the complete non-mutating preflight (preauth quota, D1 identity read, Owner quota) by 2000ms; an optional AbortSignal tells a cooperative quota backend to stop, and late async completions cannot advance to another admission stage. Synthetic tests cover never-settling quota/D1, late completion and no D1 writes. The public Worker remains 503, Production Auth disabled, Preview OFF. Neither remote quota cancellation nor staging/production readiness is verified; new HEAD Hosted CI and formal Codex Review are required before merge.


> **2026-11-03 NEXT｜原生帳號管理 Session/CSRF 與外部限流准入（僅合成）**：在 #113/#114 的封閉 Body reader 上增設隔離式 `preflightNativeAdminV1`，要求測試雙 Gate、非空 D1、外部 quota provider；任何缺失都 503，quota 拒絕 429；先做 preauth quota 才讀 D1，再驗證 HTTPS/Origin/Owner Session/CSRF，最後做 Owner quota。不得在此 PR 中提供本機 Map 假扮可跨 Worker 的分散式限流、不得接上公開 Worker 或直接執行帳號 D1 異動。Owner+Quota 檢查通過不等於正式登入/授權放行，未來需要真正共用 quota backend、稽核、源 IP 可信性、transaction-time actor recheck、Staging UAT 與明確 Production 授權。


> **2026-11-03 NEXT｜Native Admin 讀取時間與片段預算**：在 #113 固定大小緩衝區上，增加 2000ms 全讀取期限、4096 個分塊（含空塊）的嚴格上限；合成測連續空片段和永不完成的 stream，要求不能過度分配記憶體、不能無限 Await。這些是**內部合成守衛**，不是正式 Rate Limit、帳號授權、CSRF 或 Production 放行。保持相依隔離、SHA 閉合與 503 ；新 PR 最新 HEAD Hosted CI/正式 Codex Review + Clean Gate 才可 Merge。


> **2026-11-03 NEXT｜Dormant v1 Admin Request Parsing**：本增量僅建立內部 2048-byte JSON/UTF-8/UUID/五種操作欄位及 Same-Origin/HTTPS/POST/Content-Type 的 bounded parser 和合成回歸，維持公網 Worker 拒絕管理路由。進一步的 slow-drip deadline、Rate Limiting、合法 Origin/CSRF/Session/Owner 整合、交易與回復及正式 Staging UAT 應另開 PR 並取得上線授權。沒有 Production D1/Owner/Cloudflare 部署操作；不能用合成 CI PASS 宣告已上線。


> **2026-11-03 Native Admin v1 Contract + RBAC Test Matrix**：#109/#110 內部 D1 密碼與 Role/Active/Store 變更交易、#111 Worker 隔離已完成；本輪補上機器可讀 API v1 候選合約和 Owner/Manager/Staff × 五種動作的合成可驗證矩陣，記錄所有正式 HTTP Endpoint 尚不存在，絕不允許 PR CI PASS 自動啟用正式路由。持續確認 Unknown Admin URL 503/no DB，Owner 成功修改撤銷 Session，非 Owner 沒有資料異動／稽核；錯誤型別／未知欄位閉鎖拒絕。Production Native Login、D1 Write、Owner Enrollment、Restore、Access/Zero Trust 均不操作。下一階段若準備正式 API，須另做 Request parsing/resource quota、同來源及 CSRF、非同步衝突/Last Owner/回復、真實測試環境與獨立上線審查。


> **2026-11-03 D1 帳號管理發布隔離契約與防回歸測試**：內部 D1 Account Password/Role/Active/Store 合成交易已經 #109/#110 合併並完成 Main CI，但不得因未來某次 Worker refactor 意外匯入到公開 API。新增 static import graph/transitive/dynamic fail-closed tests、未知管理 HTTP route 503/no D1 read-write、Production/Preview internal Gate 缺失檢查；發布設計 Runbook 列出未來對外管理 API 還需實際授權矩陣、Session/CSRF/Source/Rate/Audit、安全審查及新的正式環境授權。若新測試失敗，必須修根因，不可以放寬安全檢查或偷偷設定 ACCOUNT_SECURITY_STAGE。使用者拒用 Zero Trust／Access，正式 Login/D1 Write/Owner/Restore 不開放。


> **2026-11-03 D1 dormant Account Access 交易驗證**：完成 #109 內部 D1 密碼輪替後，補齊 `user.role`、`user.active`、`user.assign-location`、`user.unassign-location` 的獨立內部合成 D1.batch 交易、無敏感資料 Audit、所有目標 Session 撤銷。必須在交易內重新驗證 Owner Session、角色、有效期限、CSRF、目標快照及門市有效性，且不允許重複授權產生稽核／不必要登出；維持本機服務「不得自行降權／停用」政策。此模組不由公開 Worker 匯入，不添加生產設定、API 或 Migration。後續再建立更完整的 D1 business admin API 安全驗證／部署 Runbook，正式登入、實機 D1 操作需另外授權，不能以 Node SQLite 模擬 PASS 代替。使用者不使用 Zero Trust／Access、不綁信用卡。


> **2026-11-03 D1 Native 帳號安全實驗**：前一階段 #108 已實測本機 SQLite 角色/密碼異動撤銷多 Session + audit，本階段新增 *D1 internal-only* 帳號密碼輪替交易與合成測試。必須可證明同一 D1.batch 的 Audit、條件式 Hash 更新、所有 Session DELETE；Owner Session/CSRF/HTTPS、原憑證快照及 Actor Role 於執行交易時仍有效，不許改動已失效使用者；驗證同一人自改密碼、同步輪替與交易 rollback。新內部模組不被 public Worker import，Production Native Auth 一律 disabled；不得宣稱 D1 真實環境驗收、不能自動部署正式管理 API。後續仍需設計 Role/Location/Active D1 交易與帳號管理操作 Gate、資料保護、Runbook，並按正式安全授權實機驗收。不使用 Zero Trust/Access。


> **2026-11-02 Local account session revocation evidence**：本機 SQLite `src/service.js` 角色/密碼/狀態/門市異動已經 transactionally 刪除 Sessions，毋須重新實作。改善稽核一致性：記錄實際 `revoked_sessions` 數量（無 Token/Password），集中撤銷 helper；HTTP 合成測試多裝置 Session、密碼重設前後、角色變更、門市 no-op/變更、帳號停用及 audit。Cloudflare D1 原生帳號變更交易尚未實作，不得假稱現有 localhost 代碼已保護未來的 D1 Account Admin API；必須另行設計/驗證。保持 Production Auth disabled、無 Zero Trust、D1 及 Owner 操作禁用。


> **2026-11-02 Native Logout Audit/Expiry 一致性**：PR #106 HTTPS Session 已合併。針對 `revokeD1Session` 交易的 audit INSERT/DELETE 在載入 Principal 後未核對 Session expires_at 的細小競態，加入 shared ISO cutoff、合成 expiry/revoked race/rollback tests、閉鎖 SHA256，完成 Hosted CI＋Codex＋Clean 才合併。正式 Auth、Production D1、Owner、Restore 仍禁用，Zero Trust 不採用。


> **2026-11-02 NEXT Native Session HTTPS Only**：已完成 PR #105 正式 Session/RBAC 異常門市資料 fail-closed（Postmerge CI 5/5 PASS）。原生 `loadPrincipal` 仍可能在 `http://` Request 上解析一枚外部手動注入的 Secure Session Cookie；新增入口強制 HTTPS，對不合法 URL 亦直接拒絕、不讀 D1；合成負測確保既有 HTTPS、CSRF/RBAC 沒有回歸，更新 reviewed SHA256。既有 Production Native Auth Gate 必須維持 disabled；不使用 Zero Trust，不向 Production D1 查寫或創建 Owner。


> **2026-11-02 下一項 Native Auth RBAC 安全工作**：不再重複已 PASS 的 Cloudflare Preview OFF／Worker SHA／Demo HTTP。針對 loadPrincipal 異常門市資料部分過濾，以及 hasAccess 遇 malformed principal.locations 拋出 TypeError 的情況，改成 fail-closed 並增加 SQLite 合成回歸；不開啟正式原生登入、任何 D1 SQL Write/Owner 或 Cloudflare Zero Trust。完成 CI + Codex 後再處理業務功能與原生 Auth 上線的其他防護。


> **2026-11-02 NEXT：GitHub Preview OFF 安全一致性**：操作員已關閉 Cloudflare Domains Preview 及 Builds for Preview branches，正式 workers.dev 仍 ON，拒用 Zero Trust。提交 `wrangler.jsonc preview_urls:false` 的最小 PR，維持 `workers_dev:true`、Auth disabled、D1 不變，加入靜態 fail-closed 與 SHA pin。主線 merge 可能自動 Cloudflare production deploy，驗收不能用 CI 代替；後續執行人工 G0 scoped readonly 確認 `target_preview_urls_enabled=false`、Production=true，與 Demo API 路由仍 fail-closed。不要修改正式 D1、Owner、Restore 或 Login。


> **2026-11-02 NEXT G0 Workers.dev/Preview Entry Points**：Run #41451512264 Cloudflare active 100% version/build/main SHA 實機唯讀 PASS。既有完整暴露面 inventory 要 Zone/Routes/Domain 的附加唯讀範圍；新增相同 main-only Protected Workflow 的 `CHECK_G0_WORKERS_DEV_ONLY` 模式（僅 Scripts GET、指定 Worker+Probe 的 subdomain flags），讓操作者用既有 Read Token 先證實 workers.dev 與 Preview URLs 開關，不要將其誤當 Access-policy 公網版本對照或全部 Routes 盤點。另待人工 Dashboard 確認 Preview Access Previews-only allowlist 並無痕拒絕測試；沒有進行登入、SQL Write、Owner、Restore 或 Deploy。


> **2026-11-02 下一關：G0 GET HTTP 失敗分類與操作者唯讀 Token Scope**：main 手動 Run #41447620360 由 LOCAL_CONFIG 進至 HTTP_STATUS（非 2xx）；進一步確認 DEPLOYMENTS/BUILDS 失敗端點及 enum 狀態碼，再由操作員安全核對 GitHub cloudflare-g0-readonly Secret Token 的 user-scoped 與 Workers Scripts Read / Workers CI Read；不分享/回顯 Secret，不升權至 Write。更新 PR #102 的安全診斷測試和 SHA256，正式 Review 額度不足則保持 BLOCKED，勿合併。


> **2026-11-02 下一個人工依賴：G0 Protected Environment Secret**：真實手動 Run #41420086497 在 LOCAL_CONFIG 失敗；本地 Wrangler 綁定已匹配。核對 `cloudflare-g0-readonly` Environment 的 `CLOUDFLARE_ACCOUNT_ID` Secret 是否缺失或值錯，保持 `CLOUDFLARE_G0_READONLY_TOKEN` 只有唯讀權限；不可在 Public Repo 回顯 Secret。新 PR 限於改善缺值/錯值診斷與回歸。人工修正 Secret 後才可安全重跑 main-only G0 ReadOnly，仍無 Production Write/Release 授權。


> **2026-11-02 NEXT — G0 Build 來源識別補強**：PR #100 已合併且 main Verify #41409626280 成功。原主線 G0 唯讀驗證需核對 build_trigger_metadata.provider_account_name=hun186 才可排除同名 repo／Fork 的來源歧義。建立小型純程式 PR 補上此條件、缺值 Fail Closed、離線合成回歸及 SHA256 更新；絕不可因此宣稱 Cloudflare 實站 Access／Active Version 通過，也不允許 Production Owner/SQL Write。後續仍須操作者執行受保護的 main-only G0 唯讀 Workflow。


> **2026-11-02 NEXT P0 — Active Worker 版本與目前 GitHub Commit 的唯讀對照**：Windows 公開 HTTPS 工具真實 `PUBLIC_WORKER_READONLY_HTTP_PASS`，不必再對這支工具重做 DNS/HTTP debug。新 GH main-only 手動 `Cloudflare G0 active Worker version attestation` 需 Protected Environment + 最小 `Workers Scripts Read` 與 `Workers CI Read` Token，先 GET Worker Deployments、選最新 100% 版本，再 GET builds?version_ids 精確映射 GitHub main SHA；Fail Closed 於權限不足、Split Traffic、版本/Build 不匹配。合成 CI/Codex PASS≠Cloudflare API 遠端 PASS，需後續受控手動 Run。即使驗證版本匹配，Public Host Version/Access/Preview Staging Live UAT 仍另外核對，Production Owner/Login/Write/Restore 未放行。

> **2026-11-02 P0 — Public Worker Windows GET /api/health 連線問題定位**：使用者 PR #98 更新後無 Node 的 PowerShell fallback 正常，但 `PUBLIC_WORKER_READONLY_FAIL stage=API_HEALTH detail=REQUEST_UNAVAILABLE`；沒有收到 HTTP status/Content-Type。不能直接把 Cloudflare Builds SUCCESS 或 ERROR 當成 runtime diagnosis。先開增量 PR：PowerShell catch 用 WebException/SocketException/AuthenticationException/OperationCanceledException enum 分類 DNS/Proxy DNS/TCP/TLS/Timeout，無法判斷則 Unknown；額外固定 Host 的本機 DNS RESOLVED/NO_ADDRESSES/LOOKUP_FAILED，保持只讀、固定網址、8秒/8KiB、無 Token。PR CI（含 WinPS5 Synthetic）+ Codex + Clean Auto-Merge，再由 Windows 實機回報新白名單代碼，或 GitHub 手動 GET-only action 比對網路；不變更 Cloudflare Access/Production D1/Worker Deploy。

> **2026-11-02 P0 NEXT — 修復 Windows 無 Node 時無法執行公網唯讀 HTTP 檢查**：操作者已更新 main #97，但 BAT 僅 `where node`，報 Node.js22.13 required，尚未打到 Cloudflare。最小 PR 加 Windows PowerShell5.1 GET/HEAD-only fallback 與無網路自測，BAT 自動選執行器；固定 Host、無 Token/密碼/Proxy Credentials/POST/SQL/Restore，8秒/8KiB/無重導向，失敗不輸出 HTTP Body。Windows Node22/24 CI 應真實啟動 `powershell.exe ... -SelfTest`；合併且 Main CI PASS 後操作者原樣再次執行 BAT，查 HTTP 接通狀態。這不等於 Cloudflare Active Version/Access Policy 或 Production 上線驗收。

> **2026-11-02 NEXT P0 — Cloudflare 公網 Worker 安全 HTTP 驗收與 Active Version 對照**：main PR #96 已 Merge，Hosted CI 5/5，外部 Cloudflare Build `5755c1a8-c70b-4f42-a65d-66ea810237fb` 顯示 success；這不是完整部署／實際對外流量證據。只讀、固定 hostname 的 GET/HEAD public smoke（health demo_only/schema_only/production_ready=false、命令/登入/資料路由全503、Demo HTML）建成 Windows BAT + main-only GitHub 手動 Workflow，不帶 Token、不在 Hosted PR CI 自動訪問網路；仍需 operator 真實 Run 完成並比對 Cloudflare Dashboard Active Worker Version/Commit、所有路由與 Access；Issue #42 不得因 Build SUCCESS 就盲目結案。Staging Gate 只在操作者另明確授權後啟動，無 Cloudflare Deploy、正式 Owner／SQL Write／Restore／Login。

> **2026-11-02 NEXT P0 — Staging 標準 /api/command 單一工作狀態交易（Prod 禁用）**：Production 加密備份三階段操作者實機 PASS，C/D 兩顆獨立實體硬碟，不是遠端 Restore/offsite acceptance；轉向營運 API。將 `/api/command` 僅於 `CLOUD_AUTH_PHASE=preview-readonly` 且額外 `CLOUD_ACCESS_COMMAND_GATE=staging-task-status-only` 啟動，且必須通過原本 `CLOUD_ACCESS_TASK_WRITE_GATE`、`CLOUD_ACCESS_IDENTITY_GATE`、Access JWT、Issuer/AUD/Subject、角色/門市/啟用店/Origin/intent、交易稽核之 Task Status 變更；不為一般 action 或 Prod 開寫入。新增正式 Worker Route + 本機簽章/SQLite 模擬回歸；不設定 Cloudflare 環境變數、不實際遠端寫入。CI/Codex/Clean Auto-Merge 後另做 Staging Live UAT；未確認 Workers Deployment/Access 執行環境不可宣稱正式營運或部署成功。

> **2026-11-02 NEXT P0 — 已驗證 Production 加密 SQL 封存，建立受保護第二份副本與異地證據**：操作者已成功完成 `PROD_D1_ENCRYPTED_LOCAL_EXPORT_PASS` + `PROD_D1_ENCRYPTED_LOCAL_VERIFY_PASS`，兩次 SHA 一致（Issue #34），Owner0/schema v3/migration2、無 SQL 寫入。下一項交付 Windows `run-production-d1-backup.bat` 選項3：在操作員事先複製已存在的 `.sql.aes` 後，核對兩份不是同檔、SHA256 相同、兩份各自 AES-GCM 解密+SQLite 重播成功；全部**離線、唯讀、無新雲端匯出**。不要把 USB 路徑或複製當真正異地驗證，offsite=false/Restore=false/Signoff=false，仍需獨立存放與異機驗證證據。CI/Review/Auto-Merge Gate 後交付操作者一步操作；不得重跑 Owner/first-init、直接打開 Production 登入、執行 Remote Restore 或多開 D1。

> **2026-11-02 P0 — Production D1 Export STATUS_INVALID 第二次實機失敗**：Cloudflare Export API 可能已啟動，操作者得到 `phase=EXPORT_API detail=STATUS_INVALID`，尚無 `PROD_D1_ENCRYPTED_LOCAL_EXPORT_PASS`。Code Review 對照官方 Wrangler：僅 `complete` 或 `error` 為終止，其餘 nonterminal Status 必須允許並與固定、合法 Bookmark 配合有界輪詢，不能只是白名單 `pending/in_progress`。補充 mock 測試：合法未知狀態、欄位缺省、控制字元／非字串不接受、未知狀態最多16次+不下載+不寫入、提前 URL fail closed。最新 HEAD Hosted CI + Codex Review Completed + CLEAN Gate 後 Auto-Merge，main CI 後操作者才能在低流量窗口僅重試一次。不可把輪詢失敗視為 D1/SQL 寫入；也不可宣稱加密本機備份已完成。

> **2026-11-02 P0 — Windows D1 Export API 回應診斷／相容修復**：操作者的第一筆真實 Production Export 在收到 API 後被本機工具以 `phase=EXPORT_API` 拒絕，無備份成功證據。GitHub PR #92 merged/main CI 5/5 PASS 只含合成模擬（未驗證真實 Export response）。對照 Cloudflare Export docs，更新 Bookmarks 由固定 8-8-8-32 改為有界不透明字串、內層 `type` 可缺省、增加白名單 `detail` 診斷與實證合成 Mock；保持 HTTPS signed URL、固定 Prod DB、Owner0/Schema 讀取、無 SQL 寫入、AES-GCM 和離線驗證門檻。最新 HEAD CI + Codex Review 後才能條件式 Auto-Merge，進入 Windows 低流量受控一次 Export 複驗；不可直接重試、印出原始 API、提交 Token/SQL，亦不得自行設定恢復 signoff、Owner 2 或正式 Login。

> **2026-11-02 P0 NEXT — 加密備份實機＋獨立恢復核准**：Owner+Time Travel Windows 選項3 實機 PASS 已由操作者回報，無寫入；正式 Owner=0（檢查當時），Schema v3/Migration2，Bookmark 可取得但不能宣稱真正可還原。新增本機 `run-production-d1-backup.bat`：Cloudflare Export API 專用、受控窗口、加密本機備份、離線 SQLite replay、自有磁碟資料；不新增 D1／不修改 Production。先完成 Hosted CI＋Codex Review＋條件式 Merge，再在 Windows 安全執行；若成功仍需獨立安全儲存與異機驗證（不是自動 offsite PASS）。修正 Owner 選項3 的 Read OR Write Token 提示。禁止自動選Owner2、重跑first-init或Restore/Delete。

> **2026-11-01 P0 NEXT — 一鍵 Owner/Time Travel 唯讀預檢與備份核准**：操作者在 Windows 已實測 Owner `--check` PASS（v3/2 Migrations/Owner0），另有 Scratch REST Batch UNIQUE rollback PASS；遠端 G5 Time Travel 10/29 舊 Run #40872307187 PASS 只證明當時可以讀取 Bookmark。新分支增加 BAT/Shell 選項3／CLI `--preflight`，對固定 Prod D1 執行 Owner + Time Travel GET 唯讀、故障封閉、安全輸出；不修改 Production 或 Owner write 語義。須 Hosted HEAD CI、正式 Codex Review、條件式 Merge，然後操作者實機跑選項3；獨立的加密離站備份、真實 Restore、恢復簽核仍未完成。任何 Owner 寫入需明確授權，禁用正式登入維持。

> **2026-11-01 P0 NEXT：正式 Owner 寫入前安全 Gate（未授權）＋D1 配額回收**：PR #89 已 Squash Merge main `1fddd26147c57e07e33565c054f2f472c0ccac6f`，main Verify #41299316181 5/5 PASS。操作者於全新 Scratch D1 先取得 `SCRATCH_D1_EMPTY_VERIFIED`、再取得 `DISPOSABLE_D1_REST_BATCH_ROLLBACK_PASS`（控制2筆、額外0筆）。此為使用者提供實機記錄，限定 UNIQUE 衝突測例；不是通用交易原子性認證。Production Schema v3＋Migration 2 已完成，Owner 之前為0、Login disabled；任何 Owner 寫入前重新跑**唯讀** Preflight，完成可回復點／授權／Postflight 方案後另取得明確 Production Write 核准。禁止自動執行選項2、first-init、D1 Delete/Restore。Cloudflare Free 目前已有 Prod、Staging、G5 Drill、Scratch Lab 4 個庫；持久保留 Prod+Staging，其他只在保存證據並核對綁定及未完工作後由管理員手動回收；詳見 `docs/Cloudflare-D1-Database-Lifecycle.md`。

> **2026-11-01 P0 NEXT: Disposable D1 REST Batch rollback實機**：已有 Windows 正式 Owner `--check` 本機成功（schema v3/migrations2/Owner0）；不重跑 first-init。主線 `b0a80cda2dcb9a8b881158cd60c2a6a3bf4eff66`（PR #87 merged/Main 5/5 PASS），PR #88 安全診斷已合併。新隔離實驗分支 `feat/disposable-d1-rest-batch-rollback-lab-20261101` 準備 Scratch-only D1 REST batch 交易/回滾檢測、嚴格 DB Identity/Name/Empty gate、UNIQUE 失敗注入、合成 CI/安全拒絕、操作手冊；尚未操作任何遠端 D1，**不能宣稱 REST 原子性已實證**。待 CI + Codex、使用者明確 Merge；操作者須新建獨立 Scratch DB，先 probe 再 test，只回報非敏感 PASS/Fail。Owner 寫入、登入啟用仍未授權。

> **2026-11-01 P0 Windows readonly Owner 操作修正**：使用者在 Windows 對 Owner 工具選 1，隱藏輸入後出現無分類 `E_PRODUCTION_OWNER_OPERATOR`。已知選 1 沒有寫入。新分支 `fix/prod-owner-check-safe-diagnostics-20261101` 開發安全 phase/reason 分類、D1 Read/Write Token 說明與 401/403/404/429/timeout/invalid JSON/資料檢查測試。先完成 GitHub CI/Codex Review，再依 AGENTS.md 經使用者 Merge，才讓使用者重試 **選 1** 並回傳非敏感 phase/reason。真正原因尚未確認，不應假設有權限或資料庫錯誤。Production Owner=0、login disabled，未解決 REST batch 實站回滾驗收前不可選 2。

> **2026-11-01 P0 NEXT — 操作者 Owner 啟動工具**：已完成主線 PR #86 Merge/Verify #41270968870 5/5 PASS，正式 D1 v3 已建表，兩次 readonly #41265972020/#41265998671 Owner=0 PASS，**不再 first-init**。新分支 `feat/prod-owner-operator-local-one-shot-20261101` 開發私人本機 one-click check/enroll（不經 GH Secrets、密碼非 CLI args/不落盤、main clean 和確認雙鎖、單次 Cloudflare REST Batch、嚴格前後驗與失敗不重試）、跨平台入口及 synthetic tests。PR/CI/Codex 待確認，不得聲稱已部署、Owner 已建或登入開放。下一環由使用者在安全本機環境正式操作；隔離 D1 rollback 與登入 CSRF/Session/Ratelimit/Worker E2E 尚需驗收。

> **2026-11-01 P0 NEXT**：Owner readiness 真正 D1 唯讀 Run #41265972020/#41265998671 雙 PASS（v3、兩筆 Migration、Owner=0），PR #85 merged/main Verify #41265293849 5/5 PASS；勿重跑 first-init。現開發 `fix/prod-owner-audit-cross-connection-20261101`，修正 Owner SQL 第二筆稽核過度依賴 `changes()`（跨連線可能=0）的問題、補測部分失敗與安全拒絕，**尚未執行 Production Owner 建立**。下一步需受控寫入渠道、驗證 Owner=1/audit=1 且無 Session，再另行進行公開登入安全驗收。

> **2026-11-01 P0 NEXT**：已確認 Production v3 Schema、兩個 Migration 真正完成 #41215336274；PR #84 merged & main CI #41217213971 5/5 PASS；**正式 Owner／公開登入未建立**。開發新 P0 `feat/prod-owner-readiness-readonly-20261101`，新增 D1 Readonly 人工工作流程，驗證初始化後的 Owner/稽核/Schema 準備狀態，不可寫入、不可重做 first-init。待 CI/Codex/PR Merge 後由操作員 Run workflow；正式 Owner 建立需獨立受控權限與實站核准。Token 輪替後 Environment Secrets 仍需本人核對。

> **2026-10-31 P0 最新 NEXT**：Production D1 v3 Schema 與 0001/0002 已由實站 [#41215336274](https://github.com/hun186/restaurant-business-poc/actions/runs/41215336274) PASS；不可再跑 first-init。正式 Owner 尚未建立、PBKDF2 100k 真實登入未開放。PR #84 Owner helper（合成安全工具、稽核與測試）修正 P1 稽核問題、等待最新 Hosted CI + Codex 正式複審；遠端 Owner Workflow 建立操作遭連線端安全阻擋且未建，不能宣稱可一鍵部署。Token rotation 可能讓沿用舊 Cloudflare key 值的 GH Secrets 失效，操作者需自行核對／更新，勿暴露密鑰。

> **2026-10-31 P0 #34 NEXT**：Production D1 `first-init` 手動操作仍需 Environment 安全變數和 Write Token；#41207484827 僅空庫唯讀，未做 Migration，#41210737227 main Verify PASS 5/5。分支 `feat/production-owner-bootstrap-100k-20261031` 準備獨立且不可自動執行的 100k Owner SQL 生成工具與合成測試；Production Owner GitHub Actions Workflow 因連線安全限制未建立。不能宣稱正式 Owner 或登入開通。先取得真正 Schema-only Postflight，後續才可在經授權工具下建立 Owner／啟用登入。

> **2026-10-31 P0 NEXT**：Production D1 [Run #41207484827](https://github.com/hun186/restaurant-business-poc/actions/runs/41207484827) 真實空庫唯讀 PASS，#41046807367/#40914927490 Restore drill skipped。分支 `feat/g5-pristine-first-init-manual-gated-20261031` 新增 **one-time first-init** 人工核准模式以免全新空庫初始化依賴未完成的 Restore 演練；舊版 `apply` / 既有 Recovery gate 不變。此分支僅程式/合成測試、未執行 Production D1 寫入。PR/CI/Codex/Merge 待核對；本次沒有授權正式 schema migration。完成後仍待正式 Owner 100k 密碼建立與真實端點/備份 UAT，Production auth disabled。

> **2026-10-31 #34 CURRENT VERIFIED：** GitHub `main=0eab4ddf8968f7565342b7d08cdc6c3952c519bb`，#79 merged，postmerge Verify #41196915018 PASS 5/5。真正遠端 Staging D1 0003 Migration [Run #41198456616](https://github.com/hun186/restaurant-business-poc/actions/runs/41198456616) completed/success，Wrangler 在固定 Staging UUID 上 `0003_access_identity_links.sql ✅`，有完整 before/after Postflight `STAGING_0003_SCHEMA_ONLY_APPLIED_AND_VERIFIED`。下一優先：Cloudflare Access **Previews only** 的實站保護、核實 AUD/Issuer/JWT `sub`、受控 Operator Staging Owner Link 的獨立批准、Preview GET E2E。**尚未完成** Owner Enrollment/Access Policy/Preview Gate/真實 Access E2E/Production。新工作分支 `docs/staging-access-live-0003-handoff-20261031` 僅文件與交接更新，最新 PR/CI/Codex/Merge 尚待檢查，不執行遠端設定。請依 `docs/Staging-Access-0003-live-operator-runbook.md` 續作，舊分段 `0003 尚未套用` 為歷史快照。


> 2026-10-31 P0 #34 CURRENT｜Live Staging 0003 READONLY Run #41195806621 at main `2db12d459471e99f72ec8b412a6931d6683f6bd8` completed/success and reported `STAGING_0003_READONLY_READY` (not applied). PR #78 already Merged; postmerge Verify #41190237606 5/5 PASS. Current branch `fix/staging-owner-enroll-toctou-20261031` only strengthens dormant enrollment SQL (re-check full 22-table pristine counts before each stage) and adds synthetic race tests. Remote Staging 0003 apply/Owner enrollment/Access Policy and all Production actions remain unexecuted and require separately approved operator action. Current branch CI/Codex/Merge still pending.


> 2026-10-31 P0 #34 CURRENT｜main `2b77d673cd633739b1afcad81578ac8487e91214`（PR #77 Merge，postmerge Verify #41188801114 5/5 PASS），0 open PR。新 branch `feat/staging-access-owner-enroll-20261031`：一次性 Staging 合成業主 Cloudflare Access subject→已存在 D1 Owner 身分綁定，人工 workflow_dispatch、完整 main SHA、獨立未設定的 protected Environment + typed approval、固定 Staging D1 UUID、先 0003 ReadOnly ALREADY_APPLIED 與空 Link/Session/Audit/業務紀錄再寫入。一次性 SQL 依序 inactive link→操作員稽核→啟用，後續驗證；不自動重試、不清庫。只有程式及 SQLite 合成測試，最新 Hosted CI/正式 Codex Review 待確認、尚未 Merge。**遠端 0003 apply/連結寫入/Access Policy/任何 Gate 與 Production 均未執行、未獲本次遠端授權。**


> 2026-10-31 P0 #34 CURRENT｜PR #76 已 Merge main `69b6bec81fd980df564a0050527ee482916adb03`，postmerge Verify #41186913315 completed/success 5/5。分支 `feat/staging-access-task-ui-20261031` 加入真正接到 Access JWT→D1 交易的 Staging 工作狀態畫面；明確選擇/確認、嚴格同源 POST/JSON/Intent、只讀重新驗證、失敗清畫面不自動重送，其他業務資料唯讀。原來的 Cloudflare 狀態仍是 0003 遠端 Migration、Access Policy/身份對應/寫入 Gate 未啟用且未授權，Production disabled。本 PR 最新 CI/Codex 待驗證，未 Merge。


> 2026-10-31 P0 #34 CURRENT｜main `c44a29fc814efb27b3c68fd58025b6b6009e0f01`（PR #75 合併、#41186205299 Verify 5/5 PASS），新增 `feat/staging-access-task-status-20261031`：未啟用的 signed Access `POST /api/access/task-status`，Staging 只支援任務狀態更改與 D1 原子稽核，DB SQL 在批次內核對 live role/store/identity link。專用 Write Gate 不配置、Production disabled；合成測試、closed hashes、latest Hosted CI 與正式 Codex Review 待驗證。真正 0003 apply/Access policy/人工身分綁定/遠端寫入/Production 需另行使用者授權，先不要操作。


> 2026-10-31 P0 #34 CURRENT｜PR #74 已 Merge，main `56f4cbe89e8688732a635d51a55365d352bba279`、Verify #41185073412 completed/success 5/5。新 branch `feat/staging-access-preview-ui-20261031` 提供獨立的 Staging Access 唯讀前端（非 Vercel Mock），透過已合併之 authenticated GET 顯示權限內業務、首頁及身分，無帳密/Token、Cookie讀取、儲存或寫入，完整合成測試/closed hashes 待最新 Hosted CI+Codex Review。Remote Access policy、Staging 0003 apply、身份綁定及正式 E2E 一律另需 operator approval；Production disabled。


> 2026-10-31 P0 #34 CURRENT｜main e23c633a3f8a7553203a50198a08f8b5203bd08d；PR #73 Merge & main Verify 5/5 PASS。新分支 feat/staging-access-business-readonly-20261031 延伸 gated signed Access 為營運資料/首頁統計 GET，敏感資料拒絕、Production/變更封閉。新合成測試與 SHA256 inventory 待最新 Hosted CI/Codex，通過前不 Merge；D1 0003 遠端 Migration、Access policy、身分註冊及 G5 Restore 未獲授權且未執行。下一步真正 Staging E2E 需操作員配置及證據。


> 2026-10-31 P0 #34 CURRENT｜main `1789c572308d03d0659c59e122918e85950c96cf`，PR #72 Merge + Main Verify #41181809999 5/5 PASS。此工作項在 `feat/staging-signed-access-identity-get-20261031` 增加**預設關閉**、只限 `preview-readonly` Staging `GET /api/access/me`；要求獨立 Preview Gate、可信 team issuer/aud、經 RS256 驗證與 D1 `active=1` 明確映射，不能自動比對 email/username，也不提供 Session、POST、業務寫入或 Production route，合成測試/allowlist/文件同時更新。本分支最新 CI/Codex Pending；需完整 Auto-Merge Gate 成立才允許 Merge。實際 Access Preview Policy、Staging 0003 遠端 apply、人工 Owner 身分 enrollment 與真實 E2E 仍未獲核准、未完成，Production disabled。


> 2026-10-31 P0 #34 NEXT｜截至本分支起點 main=`cd1f5921f9c909f28d3abc75c7679c8708d9cfd4`，PR #71 before/after offline evidence 已合併；新工作為 `d1-staging-access-0003-apply.yml` + `tools/cloudflare-staging-0003-apply-gate.mjs` + synthetic Node SQLite。只有 main、手動逐字確認、full-SHA、獨立 **未預置** `d1-staging-0003-write` Protected Environment 及特別允許的非敏感變數才有 Staging Schema Additive Apply 途徑。程式碼不自動觸發、未執行任何 D1 遠端寫入、CI/Codex 正式 Review Pending，不得在 Merge 後自動啟動遠端 Migration、Access enrollment 或 G5 Restore。下一階段需人工配置 Environment / Staging-only最小權限 Token / 完整備份回復證據，核對最新 Hosted GitHub 並由明確授權管理員手動 dispatch；Production disabled。

> 2026-10-31 P0 #34 下一增量：PR #70 已 Squash Merge main `0524137cf265ba14da2feae66d3e0e1798bcc5ba`，latest HEAD CI #41180712116 5/5 PASS、Codex completed/0 new Findings、P2 resolved。本分支只增加 Staging 0003 before/after **offline evidence validator** 和合成 DB 測試，禁止自動遠端 APPLY；本地遷移過程的 SQL 僅於記憶體 SQLite 合成測試執行。未完成最新 Head CI/Codex Review 前保持 PR Open；Staging 真正套用/身分連結啟用與 Production 仍未授權。


> 2026-10-31 P0 #34 NOW｜PR #69 已 Squash Merge main `95bf23800726da5bb25d52e6a88ac5aa6ca3e438`，其 postmerge Verify #41170341387 仍待最新查詢。本次新增 Staging 0003 的 **人工 GET-only 檢查** 工作流程與嚴格 baseline/schema/ledger 驗證，沒有 APPLY 分支。固定 main/protected `d1-staging`/Staging UUID、共用舊 Migration 鎖和封閉 SHA256，合成 Node SQLite 測試；最新 PR HEAD Hosted CI/Codex Pending。若 Merge 後可用 Action `CHECK_STAGING_0003_READONLY`（仍需現場受控 Token 與環境），不能擅自開放 D1 Migration、正式登入、Production 及 G5 Restore。


> 2026-10-31 P0 #34 NEXT｜PR #68 已合併 `aa0f13c189eab863ab1f5e921c212401a904ca39`，main Verify #41169668388 5/5 PASS。當前僅新增獨立 Staging 0003 Migration 選擇配置（單獨 migrations_dir、明確 staging UUID）與 synthetic schema/allowlist 驗證；保留 0002 舊工作流程和封閉目錄，**無遠端寫入或套用**。必須 Hosted CI + Codex Review + Gate 成立後才可 Merge。下一小型增量可建立嚴格、人工操作的 Staging-only 0003 Workflow，但不得擅自執行遠端 apply；Production 仍 disabled、G5 Restore 暫緩。

> 2026-10-31 P0 #34｜PR #67 Squash Merge main `14a184af02d55b2249ce9adb233b843c5984aeac`，postmerge Verify #41169303453 5/5 PASS。下一小型增量只把 D1 `access_identity_links` 的 inactive-by-default / primary+unique key / FK proposal 和合成資料庫驗證放在 `cloudflare/migration-proposals/` **隔離目錄**；現有 0001/0002 Migration 一鍵驗收與 allowlist 不變，禁止直接放行、遠端執行或當成已套用。Proposal 本地合成 SQLite 6/6 PASS，最新 HEAD Hosted CI/Codex Review 待核對。之後須單獨設計 migration 版本化 Staging-only 放行（受保護環境、人工審批、可回復證據），Owner/subject binding 人工管理，Production 仍 disabled。

> 2026-10-31 P0 #34 CURRENT｜主線 `3a66e99ab9c4b7287cfe86d7e07237a841cc1186`（PR #66 Squash Merge）Postmerge Verify #41165785965 5/5 PASS；本階段小型 PR 只處理「可信 Access JWT 的 subject → 人工預先核准的 D1 使用者、角色、有效門市」之內部唯讀查詢。不存在的 `access_identity_links` 表必須 null/deny；實際 D1 v3 migration 與 enrollment 故意不包含，防止自動帳戶授權。僅合成測試/文件/closed SHA256，**最新 HEAD Hosted CI/Codex Pending、尚未 Merge**。後續另設計版本化 mapping migration/嚴格授權註冊/Session/CSRF、實站 Preview Access E2E；Production 繼續 disabled。

> 2026-10-31 P0 #34｜PR #66 初輪 Hosted Verify #41165314213 5/5 PASS；正式 Codex Review 對原 HEAD `439e68b8c755b51b6b491605275003d7dd92bd0c` 提出有效 P2：Header 合法但 Payload/Signature 破損仍造成 JWKS Fetch。已修正 `keyHint` 在網路前驗證完整三段 canonical Base64url、signature 256–512 bytes 和 payload JSON 物件**僅結構、不信任 claims**；增加 empty/bad/short/malformed payload 網路零請求回歸，本地 4/4 PASS，Git blobs 和 SHA256 清單同步更新。**修正後新 HEAD Hosted CI／正式 Codex Review Pending，尚未 Merge**；無公開 Worker 路由／登入／D1 write／Production 變更。

> 2026-10-31 P0 #34｜PR #65 已正式 Squash Merge `da82791424199c0162e61824e6e9dc17e2ba8590`，最新 HEAD `493d8f24188b997404ad4627101927192eb63cd6` Verify #41165009136 5/5 PASS，Codex re-review Completed/0 new Findings/2 Threads Resolved。此分支第三增量只新增**未接 Worker 公開路由**的 `cloudflare/access-identity-internal.mjs`：從未驗簽 header 中的 kid 只取公鑰索引，從固定 team JWKS Loader 讀取公鑰，再使用原有 WebCrypto RS256 完整驗簽、aud/iss/time 檢查後才回傳 subject；無 Header/驗證失敗皆 null。合成 RSA E2E local 4/4 PASS，最新 Head Hosted CI／正式 Codex Review Pending。沒有登入、D1 身分授權、Session、正式 Access 設定或 Production 變更；Production disabled。

> 2026-10-31 P0 #34｜PR #65 初次 Hosted Verify #41164764670 **5/5 PASS**，正式 Codex Review 對原 HEAD `bc8873cdcc38174d54ec916523aafd33553ea13e` 指出 2 個有效 P2：（1）無有效 cache 時 fetch 失敗未節流；（2）未命中 kid 刷新會阻塞可用的快取 kid。已修改 JWKS Loader 先回傳仍有效、相符的 cache，再加入 pending；所有刷新失敗均遵守 30 秒節流；新增合成回歸 Local **8/8 PASS**、exact Git Blob 核對並更新 SHA256 Manifest。**新 HEAD Hosted CI／Codex 複審待驗證，PR 未合併**；無公開路由、登入或 Cloudflare 遠端寫入，Production disabled。

> 2026-10-31 P0 #34｜已核對 PR #64 Squash Merge `db2e208e0af6680b6f0fd4d833ccc3f0185a862a`、合併後 Verify #41164519699 5/5 PASS；接續小型內部 JWKS 公鑰載入器，針對固定 HTTPS team cert endpoint、redirect/size/timeout/key rotation/cache 以合成測試護欄驗證，尚未對接公開 Worker 或 Cloudflare 遠端。Local 6/6 PASS，PR Head Hosted CI／正式 Codex Review Pending，禁止宣稱 Login/Production D1 Ready；需依已授權 Auto-Merge Gate 核對後才能合併。

> 2026-10-31 P0 #34｜PR #63 Squash Merge main `5663f604ec1a98dee99097d4c7bb47b2287aad22`，合併後 Verify #41107287991 success 5/5，真實 HTTP GET-only Staging Preview #41162137307 `STAGING_HTTP_GET_ONLY_ANONYMOUS_PASS`、D1 `schema_only`。下一增量新增**未接公開路由**的 Cloudflare Access JWT WebCrypto RS256 驗證器、實際 RSA 合成簽章正負測試、關閉的 SHA-256 Allowlist；由於目前 Worker 使用 Static Assets，Cloudflare 的 `ctx.access` 不會傳給 Worker，未來必須驗證已簽章的 `Cf-Access-Jwt-Assertion` 並從可信 team 取得 JWKS。**尚未開通真正登入、未驗證 Access policy / JWKS 可信載入 / Hosted PBKDF2 CPU，Production disabled、沒有 D1 遠端寫入。** 此增量需最新 HEAD Hosted CI 與 Codex 正式 Review；Merge 另需使用者同意。

> 2026-10-31 P0 #34 | PR #62 已授權 Squash Merge main `1927555bd7e82b02d269069d2d0153a4849aa87d`，postmerge Verify #41097660277 completed/success 5/5。後續增量只新增 main-only 人工 Staging Preview GET-only 匿名 HTTP smoke（固定 Cloudflare Workers Preview hostname、禁止 redirect/credentials、預期 401/400/503，health D1 schema_only）、合成負面測試與 SHA256 關閉清單；尚未執行新的真實遠端 HTTP 驗收、沒有實際登入/資料寫入，也不代表 Cloudflare Access 驗收。需最新 PR Head Hosted CI、正式 Codex Review 與使用者 Merge 授權，Production disabled，G5 Restore 仍暫緩。

> 2026-10-30 P0 #34 **業務目標優先**：暫緩 G5 destructive Time Travel Restore / 新帳戶[#61](https://github.com/hun186/restaurant-business-poc/issues/61)，不能假造 Restore signoff。對目前已存在及核對的 Staging D1 v3/0002（G1 #40854101717）先完成真正 Worker 的 D1 讀取；分支 `feat/staging-d1-readonly-overview-20261030` 增 `/api/overview` 四 KPI 真實 SQL 聚合（Session、Store/Role、低庫存帳本，Preview only），合成試驗／Runbook。**下一階段**：Hosted CI、Codex Review、授權 Merge、受控 Staging 真實 HTTP E2E；再開虛構 Owner 登入/登出 + Access/CPU/Rate limit 可用性，逐模組串接業務交易。正式 Production D1 尚空庫且 /api/login & /api/command 503，無法因本 PR 自行放行；既有 G5 Production initialize 的 restore signoff gate 不可冒名填入，將來需另審真實備份/可回復性替代條件。PR #60 G5 文件-only 仍 OPEN，需另行合併授權。

> 2026-10-30 G5/#46 RECENT VERIFIED：最新 **G5 D1 Inspect #41046807367**（main `61912fb594173e61ae140c56914bf40c2fc20688`）於臺灣 19:15 `inspect SUCCESS / drill SKIPPED`、遠端 `G5_DISPOSABLE_D1_PRISTINE_READONLY_PASS`；搭配先前 GET-only Worker/Pages direct binding #41041385954 PASS（1 script/47 versions/0 Pages/0 direct matches）。本文件 PR #59 更新 B1 機器證據；B2 人工 Cloudflare D1 當前確認、A Worker/Pages 間接存取／獨立審核、C Audit Logs／所有操作者與變更窗口、D Write Environment 防越權/獨立 reviewer/短效 Write Token 未配置確認、E 私有審核簽名 **均 PENDING**。不得當作具破壞性的 G5 Restore 許可；PR 新 HEAD 需要 Hosted CI／正式 Codex Review；Merge 另需使用者明確同意。

> 2026-10-30 G5/#46 NEXT（機器證據 PASS，但人工簽核 BLOCKED）：最新 main `61912fb594173e61ae140c56914bf40c2fc20688`，Postmerge Verify #41039593794 success；真人觸發 Cloudflare GET-only #41041385954 **completed/success**，盤點 1 Worker script、47 versions、0 Pages、0 目標 D1 直接綁定。舊 D1 inspect #40914927490 attempt2 10/29 PASS 空庫/quick_check/Bookmark，**非現時獨占使用證據**。新增 Runbook 獨立安全覆核工作單：A Cloudflare Worker/Pages/deployed versions/間接路徑、B 當下新 inspect 僅 read-only、C Audit Logs + 其他操作者/排程及變更窗口、D GitHub d1-recovery-drill-write main-only 和可行的真正獨立 reviewer + Prevent self review／防 bypass／無預置寫入 Token、E 人工審批和私有證據索引；全部未經管理員證實應保持未完成。**沒有 Cloudflare Dashboard/Env 安全配置 API 權限，不能代簽**。本分支為文件/記憶 PR，需 Hosted CI + 正式 Codex Review + 使用者另一次 Merge 授權；不授權 Restore，不設定 `G5_DRILL_RESTORE_APPROVED`，不進行 D1/Production Writes、Migration 或擴權。

> 2026-10-30 G5/#46 NEXT：`main=233a1c1b58c3865884456d95b8f321764ec35aa5`，Postmerge Verify #41027139504 PASS；真正 GET-only Run #41027408751 **FAIL** `PAGES_LIST/PAGE_TOTAL_PAGES_INVALID`（新 SHA 非重跑）。PR #57 已允許 null/undefined 並對型別另編碼，所以可能為 numeric 0／負數／小數，**沒有原始值證據，不能武斷判定**。新的限定修正僅在 verified empty Pages project list（page1/total_count0/count0/result[]）允許 total_pages0，所有非空及數量矛盾仍拒絕；覆蓋 synthetic regressions、SHA256、Runbook。需 Hosted CI＋正式 Codex Review＋另次 Merge 授權，之後才於最新 main 建新 GET-only G5 Run。未准 D1 Restore / Production Migration / D1 Write / Cloudflare 權限擴增。

> 2026-10-30 G5/#46 NEXT：最新 `main=70a07aab4f034ccf184385c5f53e0654f17a80ca`、Postmerge Verify #41023736114 PASS；實際新 G5 GET-only #41023956018 **FAIL** `PAGES_LIST / VALIDATION_FAILED / PAGE_TOTAL_PAGES_INVALID`。核對證實不是舊 SHA；因日誌不含原始值，不能假設是 null。新分支只把 **null/undefined** 當作無可用選填 `total_pages` 提示，完整性仍嚴格以必填 `total_count/per_page/page/count`、跨頁總筆數/唯一專案驗證，提供的非數字型別加固定安全 `PAGE_TOTAL_PAGES_TYPE_INVALID`，不合法數字仍拒絕。CI + 正式 Codex Review + 新 Merge 授權後再開新 GET-only main G5 Run。所有 Restore、Production Write、權限擴增仍禁止。

> 2026-10-30 G5/#46 NEXT：最新 `main=77db23f3e49b108c8246682546febcb35d2e6f9d`，合併後 Verify #41019351188 5/5 PASS；真正 G5 GET-only #41020107558 失敗於 `PAGES_LIST / VALIDATION_FAILED / PAGE_TOTAL_PAGES_INVALID`。根據 Cloudflare 官方 Pages List Schema 的 optional total_pages，將 total_pages 省略情形改成從**必填並嚴格核對**的 `total_count` 與 `per_page` 計算總頁數，null／錯誤型別／不一致仍拒絕；維持完整資料累積、跨頁一致性和 Pages 已部署版本確認的 Fail Closed。完成新 PR Hosted CI＋正式 Codex Review，需使用者明確 Merge 才能從最新 main 另行執行 GET-only G5 Run。**不得將程式測試通過寫成遠端 G5 盤點成功，Restore／Production Migration／寫入尚未核准。**

> 2026-10-30 G5/#46 NEXT：latest main `019b74b30b582e630aa4ee78aac6a969d1790676`，PR #54 postmerge Verify #41015489859 5/5 PASS；正式 Cloudflare GET-only #41016132258/#41016228381 都在 PAGES_LIST `VALIDATION_FAILED`。準備診斷 PR：保留所有分頁完整性檢查，僅增加固定 `validation_code` 分辨伺服器回覆缺漏、頁數/計數不一致、專案名稱驗證，**不輸出任何 API 欄位值/名稱/Token**。最新 HEAD 必須 Hosted CI、正式 Codex Review，再獲使用者新 Merge 授權，合併後新開唯讀 `main` Run 才能判定實際原因。任何 Restore、Production migration/login/write 仍禁止。

> 2026-10-30 G5/#46 NEXT：最新 main `62e43fce4ef8439c9039579ba8e12817cd5bc462`，正式 GET-only Run #41009848022 回報 `PAGES_LIST / HTTP_BAD_REQUEST bare_probe=OK page_probe=OK per_page_probe=HTTP_BAD_REQUEST`；確認 `per_page=20` 參數觸發 HTTP 400，`page=1` 有效，但還不能宣稱完整 Pages D1 Binding 盤點 PASS。現在開發只用 `page=N` 清單、依遠端 `result_info.per_page` 的嚴格分頁；不能用單頁成功繞過全量/已部署 Pages 綁定驗證。完成 Hosted CI + 最新正式 Codex Review、獨立 Merge 授權才新開 main 手動讀取。不得提前跑 Restore、Production Migration／登入／寫入或擴大 token scopes。

> 2026-10-30 G5/#46 NEXT：PR #52 已合併，main `8fa3600c6a7586cdf598810db8d3a8dd98ac83df`，Postmerge Verify #41002428857 PASS。真實手動唯讀 Run #41002452609 回報 `PAGES_LIST / HTTP_BAD_REQUEST bare_probe=OK`；帶 page+per_page 400，無 query 成功，**仍未有完整 Pages D1 Binding 覆蓋證據**。本分支以額外 2 次 GET 對照 page-only / per_page-only（連既有 bare 上限 3 次）追查 query 支援情形；需 Hosted CI、Codex Review 與獨立使用者 Merge 授權，之後由 main 新開唯讀工作流程取證。絕不可將對照 GET 結果當作 no direct binding PASS。D1 Restore、Production migration/login/write、offsite recovery sign-off 仍未完成。

> 2026-10-30 G5/#46 CURRENT（PR #51 merged 後）：最新 main `111f302ad2f8c68102f3ab792ddc000f1a99f060`，正式 GET-only Cloudflare Pages 盤點 #40998874342 明確 HTTP 400（`PAGES_LIST / HTTP_BAD_REQUEST`），尚未驗收、不可宣稱無直接綁定。下一步提交第一頁 paged 400 的**一次性無 query GET** 安全對照診斷（固定 `bare_probe`、永遠原錯誤 Fail Closed）；完成獨立 PR／CI／Codex Review 後才徵求 Merge 授權，再新開 main workflow_dispatch。任何 Remote Restore／Production migration、登入或寫入不在本階段授權內。

> 2026-10-30 G5/#46 NEXT：在 main `0dd0484889f3332e9a84b4b9dfde97d5b6aa0326` 上開發 read-only Worker/Pages D1 binding inventory PR。`d1-recovery-drill-write` 的 Branch main-only/Variables 由使用者回報完成，GitHub Connector 無 API 證明；無 Collaborator 無法設定 Required reviewers。新 GET-only 工具與 workflow 必須先完成 Hosted CI／正式 Codex Review 並取得另一次 Merge 授權，然後配置 `d1-recovery-drill-binding-readonly` Environment 和 Worker Scripts Read + Pages Read 專用 token，才可人工發起唯讀 GET 盤點。`G5_DRILL_RESTORE_APPROVED` 與 Write Token 仍不啟用，真實 Restore、offsite backup、RPO/RTO 及 Production Ready 仍 NOT_DONE。

> 2026-10-30 G5/#46：以最新 main `938805ac0fa53fe7c0aa462b23e9b0292e8e5fcc` 為基底的安全加固分支新增每次執行都須確認的 Cloudflare 無 Worker Binding 與無並行使用者雙重 typed attestations；Workflow job guard、注入 Write Token 前 approval gate 與 CLI 三層 Fail Closed，增加未授權拒絕回歸與 SHA-256 閉鎖清單。已驗證 disposable 唯讀 Inspect #40914927490 Attempt 2 成功；遠端 Restore、Write Environment 實際保護與最小權限、加密異地備份、RPO/RTO、Production Login 仍未驗收；本分支 CI/Codex/合併另待核對，不得自行執行 Restore 或 Merge。

> 2026-10-30 / PR #41 G0 整合至最新 main（已含 PR #47 的隔離式 D1 Pin UUID）：新增固定 Cloudflare GET only 的 Worker/Domain/Zone 公開暴露面盤點、主線人工 Protected Environment 工作流程、synthetic total_count/多頁 fail-closed 測試及 reviewed SHA-256 allowlist。PR #41 前一 HEAD 903d15d 已通過 Verify 5/5、Workers Build 與 Codex 無 Findings；本整合 HEAD 須重新 Hosted CI + 正式 Codex Review，未通過前不可 Squash Merge。PR #47 已合併，但**未對真正 Cloudflare D1 API 做 remote inspect 或 Restore**。G0 仍未實際運行，Access / 正式登入寫入不可宣稱開放。

> 2026-10-30 / #46：G5 disposable D1 **Pin-ID PR 待審**：UUID 已由使用者提供，未經 Cloudflare API 唯讀核對；main 目前仍為 PENDING 占位，僅 PR 提議納入新 UUID。必須通過 Hosted CI / 正式 Codex Review 並由使用者另授權 Merge。然後人工先做唯讀 inspect；任何 remote drill/Production migration/login/write 都禁止提前執行。


> G5 2026-10-29：Time Travel Read-only Live Run #40872307187 PASS。新增 **獨立 disposable D1 Restore 演練**的合成測試／安全 Workflow（code only），等待另建實際 Cloudflare 演練庫、PR 審查 Pin UUID、受保護 Environment、Token、人工 inspect 與 write/Restore 授權。Production / Staging 仍不得 Restore、Production Migration / 登入仍禁用。


> 2026-10-29 G5：Production 空庫遠端唯讀 Run #40865818477 Attempt 3 PASS；本輪開發 Time Travel metadata/bookmark **read-only capability** + 完全隔離 SQLite 合成還原，尚未 Cloudflare 實際 Restore，未完成遠端演練/加密異地備份/RPO/RTO/簽核。Production Migration 仍禁止執行。


> 2026-10-29 P0 G5：Production D1 初次 Schema 安全流程程式開發（含獨立 read-only preflight / 人工簽核 apply）已提交本輪工作，**真實 Prod 仍空庫，沒有跑 Migration**。G1 Staging 遠端只讀子關卡 Run #40854101717 實際 PASS；G0/G2–G6 未整體通過。不得開放 login/write；實際 Production apply 另需使用者獨立授權及回復演練證據。


> P0 #34 G1（2026-10-29）：新增手動 Cloudflare Staging D1 只讀遠端驗收 Workflow / 離線 Schema Guard；只有 code，尚未遠端執行。其他 G0 G2 G3 G4 G5 G6 尚未完成，不得開放正式登入。


> 2026-10-29 P0 #34：D1 盤點確認內部原型已提交開發分支（PR 與 CI/Review 須以 Hosted 最新狀態確認）。只有合成資料與未接線交易 API，不能視為正式 Cloudflare 生產寫入、Access、備份或 UAT 完成；RB-006 進階排班繼續後延。


> 2026-10-27 主線事實快照：核對 GitHub PR #1、#7–#10、#12–#24 已合併，當時沒有未結 PR。`MERGED_CODE_ONLY` 僅代表程式碼入 `main`，**不代表 Windows 實機、Vercel 正式部署、Cloudflare Access/Hosted CPU、production D1 或業主驗收已完成**。歷史日期在 `.codex/memory.md` 仍保留；後續需以最新 Hosted GitHub 與實站驗證覆蓋此快照。


| ID | Status | Priority | Work |
| --- | --- | --- | --- |
| RB-001 | MERGED_CODE_ONLY | P1 | PR #1 已合併（PoC 基礎營運、SQLite/RBAC/稽核）；現有 main 程式合併後驗證已進行，但業主 Windows 安裝、真實門市權限/災難復原與上線前驗收仍待辦 |
| RB-002 | PLANNED | P1 | 多人正式部署拓樸、HTTPS、Secure Cookie、遠端連線安全與後端儲存選型 |
| RB-003 | MERGED_CODE_ONLY | P1 | PR #26 已 Squash Merge `1eb9fa7930c49c4dcecc90b8c4ca683d3859a0b8`，main push CI #40505949563 5/5 PASS、正式 Codex Review 無新 P1/P2，2/2 Threads Resolved；RBAC 矩陣已納入主線，但正式門市角色政策／Windows 多使用者實機 UAT 尚未執行 |
| RB-004 | MERGED_CODE_ONLY | P1 | PR #1 自動備份、無資料異動跳過與站內備份管理程式已合併；Windows 隔離還原、備份磁碟隔離/異地複本及業主簽收尚未執行 |
| RB-011 | MERGED_CODE_ONLY | P1 | PR #28 Squash Merge `0e8c80f8364b6b268c6ec39874a7b0cfebdbcf71`，主線 push CI #40603773240 completed/success；外接/異機快照唯讀 SHA-256/SQLite 校驗與 BAT 已合併，但未進行真正異機啟動或真人災難復原簽收 |
| RB-011-SMOKE | MERGED_CODE_ONLY | P1 | PR #29 已 Squash Merge，main `a35d72df79fdcb1d7ce29934f5d421ffa6ab329a`，Verify #40613800190 5/5 PASS；單機隔離 synthetic HTTP 還原回歸已入主線，但真正 Windows 異機、舊 Session、RTO/RPO、業主簽收均未實測 |
| RB-011-SESSION | MERGED_CODE_ONLY | P1 | PR #30 已 Squash Merge `b0e02aadc9bfc0d9707727e460cec149af070872`；原 HEAD `0ed4b027ec7001dcf3ffe53fd653295579ec0f28` Hosted Verify #40622456552 5/5 PASS、Codex Completed／無重大 Findings／0 Threads。Session 舊 Cookie 401 合成測試及停機清理 SOP 已入主線；實機 Session 撤銷仍待驗收 |
| RB-011-UAT | MERGED_DOCS_ONLY | P1 | PR #32 Squash Merge `40d3607789d3bc14ececd56fb6d7f1b69d6bfad9`；主線 Verify #40628721464 5/5 PASS。G0–G7 UAT 空白範本／RPO 定義已入 main，但 Issue #31 真實 Windows 異機還原與業主簽收仍 NOT_RUN |
| RB-005 | PARTIAL_CODE | P2 | PR #10 多品項叫貨與供應商分單已實作；批號效期、FIFO/成本法、耗損/進銷存報表等仍待規劃與驗收 |
| RB-006 | IN_REVIEW_PARTIAL_CODE | P2 | 第一階段新增跨日班（end_time < start_time 代表翌日）、前／當／隔日與跨店防重疊、UI 隔日標示、合成回歸；SQLite v3 無遷移。**月曆、換班、假別工時／人力、請假衝突仍未完成**；初輪 Hosted CI 通過，Codex P2 指出 9999-12-31 上界繞過防重疊；已新增 0000/9999 邊界回歸，新 HEAD CI／複審待驗，未授權不 Merge |
| RB-007 | PLANNED | P2 | 課程附件、測驗題庫、複訓與多維度考核流程 |
| RB-008 | PLANNED | P2 | 預定保養、開關店 SOP、值日表、設備／食安檢查表 |
| RB-009 | PARTIAL_CODE | P2 | PR #8 已提供 Excel 匯出及列印預覽；進階庫存成本/營運分析、POS 介接與業主使用流程仍待規劃 |
| RB-010 | MERGED_CODE_ONLY | P1 | PR #27 已 Squash Merge `e6827cb7436c7b86b1808d4f0de55983138eac28`；合併後 main push CI #40542421530 **5/5 PASS**。Windows 雙擊隔離備份驗證 CLI/BAT 與來源唯讀防護已入 main；正式業主 Windows 實機部署、登入/操作及災難還原簽收仍未執行 |

| RB-011-PRICING | MERGED_CODE_ONLY | P1 | 已合併 v3 食材歷史進價、叫貨驗收單價、菜品配方與估算毛利；屬估算功能，正式營運成本／會計與真實菜單驗收尚未完成 |
| RB-012 | PLANNED | P2 | FIFO／移動平均、批次效期、稅費／折扣、POS 出餐扣料與營運會計成本 |
| RB-013 | PLANNED | P2 | 與 AI menu-planner 的可控、版本化資料交換與食材識別碼映射，目前未做 |

| RB-014 | MERGED_CODE_ONLY | P1 | Vercel Demo 虛構菜單、食材歷史價、配方與成本估算、進貨驗收價格已合併；公開網站最新部署/人工互動仍須獨立驗證 |

| RB-015 | MERGED_CODE_ONLY | P1 | Vercel Demo 虛構智慧備份教學（定時檢查、無更新跳過、手動版本/保留/刪除）程式已合併；不能視為真實資料庫備份 |

| RB-016 | MERGED_CODE_ONLY | P1 | 本機登入後表單 reset 非同步錯誤修正及回歸程式已合併；正式 Windows 操作仍需人工驗收 |

| RB-017 | MERGED_CODE_ONLY | P1 | 本機離線 owner 密碼復原（備份驗證、SQLite 防護、Session 撤銷、稽核）已合併；Windows 中文 BAT 為 RB-018，現場演練仍未完成 |
| RB-018 | MERGED_CODE_ONLY | P1 | PR #7 Squash `d307bc38967f05446dd79b3b093a2085d669a364`，main push CI #40464034678 **5/5 PASS**；Windows 業主離線復原雙擊 BAT 已合併，正式 Windows 業主機操作/備份還原尚未現場驗收 |

| RB-019 | MERGED_CODE_ONLY | P1 | PR #8 已合併安全稽核直接 TCP 來源 IP（owner 查閱，不信任可偽造標頭）；過去紀錄來源 IP 無法追補，正式環境可信代理另需驗證 |
| RB-020 | MERGED_CODE_ONLY | P1 | PR #8 已合併從授權列表產出 .xlsx／列印預覽與條件篩選；真實業主 Excel／印表機工作流程尚未驗收 |
| RB-021 | MERGED_CODE_ONLY | P1 | PR #9 Squash `6e474b187843179dc2af15836f55675210eca3a4`，main push CI #40484482579 **5/5 PASS**、最新 Head Codex 無重大問題；owner-only 菜品封存/恢復與配方食材移除程式已合併，正式營運與 Demo 人工操作尚未驗收 |

| RB-020-SEC | MERGED_CODE_ONLY | P2 | PR #8 已合併登出清除報表快取、列印 CSS 鎖定及非同步舊報表重現防護；正式場域操作仍待人工驗收 |

| RB-022 | MERGED_CODE_ONLY | P1 | PR #10 已合併多品項叫貨、供應商分單、整張主管核准／驗收、逐行價與 LINE 人工草稿；實際 LINE 分享與門市工作流程尚未真機驗收，草稿不代表已發送 |

| RB-022-SEC | MERGED_CODE_ONLY | P2 | PR #10 已合併正式與 Demo 的同步提交鎖、按鈕停用及失敗重試回歸；真實跨裝置/慢網路與人工連點驗收尚未執行 |

| RB-022-MODAL | MERGED_CODE_ONLY | P2 | PR #10 已合併共享 modal 生命週期 ticket、DOM instance guard，避免舊 GET/關閉後回應覆蓋新視窗；保留 VM 回歸，真實瀏覽器操作待驗收 |

| RB-023 | DONE_STAGING | P1 | Cloudflare Workers＋D1 staging v3 Schema 已經 Run #40172089719 遠端驗證 PASS；prod D1 仍未 migration，正式 API 未上線 |
| RB-024 | PLANNED | P1 | D1 正式/Preview 各建獨立資源與 migration；Worker Auth/RBAC/CSRF/安全初始業主建立；各營運模組 D1 原子性資料存取；加密異地備份與災難復原驗收後才可交付業主 |

| RB-025 | MERGED_CODE_ONLY | P1 | PR #14 的 WebCrypto Password、Session／Origin／CSRF／RBAC 基礎已合併；Preview /api/me 唯讀，Production Auth disabled，雲端登入仍未對外啟用 |

| RB-026 | DONE_STAGING | P1 | PR #15 已合併、Run #40188578478 實際建立 staging D1 active Owner=1、Session=0、Schema/FK 驗證 PASS；Cloudflare 正式 Login API 仍 503 |
| RB-027 | PLANNED | P1 | Workers Free CPU 10ms 下之 PBKDF2 600k 真機成本／相容性驗收，與 login 防暴力破解、帳號鎖定稽核、雲端原生 Session 與登出開發；不可在性能／安全證據前啟用實際登入 |

| RB-028 | MERGED_CODE_ONLY | P1 | PR #17 已合併 D1 Login/Session/Audit/限流與 0002 程式；**staging D1 0002 已於 PR #18 的 Run #40204026605 套用驗證**，production 未套用，公開 API 仍 503，Hosted CPU/Access 尚未實測 |
| RB-029 | PLANNED | P1 | Workers Runtime 真機 PBKDF2 600k CPU/付費方案與 Cloudflare CF-Connecting-IP 來源可信度 驗收、Preview Access 限制與獨立 staging Worker；全部完成且驗證前不得開啟公開真實登入 |

| RB-028-P2 | MERGED_CODE_ONLY | P2 | PR #17 的 NOCASE/來源索引與過期登入嘗試清理程式、D1 0002 migration 和 EXPLAIN 測試已合併；staging 0002 已驗證、production 未套用，Cron 真實排程未設置 |

| RB-030 | DONE_STAGING | P1 | PR #18 已 Merge；CHECK #40203410303 PASS、APPLY #40204026605 PASS，staging D1 `0002` 實際套用並完成 ledger/三索引/Owner/FK 驗收；production 不變 |

| RB-031 | DONE_LOCAL | P1 | PR #19 已 Merge，手動 synthetic local workerd 三樣本 Run #40208993373 PASS；wall median hash/正確/錯誤 79/79/78 ms，**非 Hosted CPU** |
| RB-032 | PLANNED_HOSTED_VALIDATION | P1 | PR #20 已 Merge，但 Hosted PBKDF2 探針仍 disabled／未部署；待 Cloudflare Worker-level Access 與所有 URL/Bypass 現場證據，才可另行授權部署、測量實際 CPU time |
| RB-033 | MERGED_CODE_ONLY | P1 | PR #21 已 Squash Merge `85f055e74593`，main push CI #40375126939 5/5 PASS、Codex 無新 P1/P2、歷史 Threads 8/8 Resolve；只有靜態安全檢查與 Access 驗收 SOP，**遠端 Access/Hosted CPU 尚未驗證** |
| RB-034 | MERGED_CODE_ONLY | P1 | PR #22 已 Squash Merge `324677783fc1`，main push CI #40380907839 5/5 PASS，正式 Codex Review 最新 HEAD 無重大問題，唯一 P2 已 Resolve；私人 Access 證據紀錄格式稽核僅離線功能，**未驗證真實 Cloudflare Access** |
| RB-035 | MERGED_CODE_ONLY | P1 | PR #23 已 Squash Merge `98e88811658b`，main push CI #40421482417 **5/5 PASS**；Workers invocation CPU/Wall/outcome 人工去識別化資料之離線分析已合併，**未部署探針、未取得真實 Hosted CPU** |
| RB-036 | MERGED_CODE_ONLY | P1 | PR #24 Squash Merge `832165a00430`，main push CI #40435777549 completed/success **5/5 PASS**；Cloudflare 內部 Login IPv4/IPv6 正規化已合併；CF-Connecting-IP 實站可信性、Access、Hosted CPU 未驗證，公開 Login 仍 503 |

> **2026-11-03 Quota transport × Owner preflight integration synthetic-only (independent PR)**: Based on main #121 `54135d5de67bffd0e9b3f8ff288a94c508752083`; add separate integration tests for the already merged external atomic quota adapter and dormant Owner admission: Owner success, preauth deny/invalid/throwing, Owner scope deny, and Manager restriction, all no request body reads or D1 batch writes. No code to enable shared limit backend or public Worker; no production login, D1/Owner/Restore action. This independent PR may be reviewed alongside #122 but only merged when own latest HEAD 5/5 Hosted CI + Codex Completed zero findings + no conflicting Main updates.

> **2026-11-03 STAGING｜Offline native admin preflight→decoder (PR targeting integration branch, review pending)**: Based on main `c65a1d8b8da74555248d9b20979fe63ecd6bb86a`, add private `prepareNativeAdminCommandV1` to guarantee Owner/Session/CSRF and both supplied quota checks precede any JSON stream consumption, without dispatch or D1 writes. Extend synthetic regression and fail-closed Worker import guard. Release gating remains strict; use `integration/native-admin-safety-batch-20261103` then a single final release PR to main to minimize Vercel Production builds. This is neither live admin access nor real shared quota and must pass Hosted CI/Codex review before merging into staging.

> **2026-11-03 STAGING｜Transaction-time actor invalidation matrix**: From staging `e612b490d20a6920531c8420099de7333a22507b` (#125 merged), new SQLite-only tests exercise CSRF rotation, Session expiry and Owner deactivation after lookup but before batch, across role/active/assign/unassign and password. Must return 409 and leave target/session/audit unaffected. No production data/Cloudflare writes, no public API, no rate-limit provider. Latest HEAD Hosted CI/Codex/merge gate required; batch integrated only once to main.

> **2026-11-04 STAGING｜Fail-closed external Quota adapter**: Based on main `9e962dce29c4835bd2a9072b73d977d64662ce74` (#127 Main CI PASS, Vercel READY), harden dormant quota contract against Proxy/accessor keys, forged AbortSignal and backend secret-bearing errors. Normalize all adapter errors; add synthetic tests and exact byte pins. No live shared quota or public API, Production D1 or Owner operations. Batch PRs target integration branch, one final main release; require latest-head Hosted CI, Codex Review and clean Gate.

> **2026-11-04 STAGING｜Canonical Owner quota identity**: After #128 integration commit `42a253fb3b94658398f0a77a791a61f8401dce47`, add exact lowercase UUID validation of D1 principal ID before dormant Owner-specific quota. Synthetic negative IDs cannot pass preflight/prepare nor consume owner quota or body. Align with external adapter contract; no public Worker, real D1 mutation, quota backend, Owner enrollment or Restore. Latest HEAD Hosted CI/Codex Review and clean gate before staging merge; one Main release for the batch.

> **2026-11-04 STAGING｜One monotonic budget for private preflight + bounded decoder**: Following integration `638d82d798d31c8a72be84650f3bb5b135678b32` (#128/#129 reviewed and merged), add a 2000ms maximum combined preparation budget. A slow Owner/quota preflight cannot restart a fresh 2-second stream read; caller-supplied internal options may shrink but cannot increase it. Synthetic checks for short timeout, preauth delay, malformed budget, no D1 writes. No public Worker route, production Auth/D1, quota backend, Owner enrollment or Restore. Hosted latest HEAD CI/Codex/Clean required and only one final main release.

> **2026-11-04 STAGING｜Durable Object candidate core, not deployed:** add an isolated fixed-window quota state machine using transaction-backed DO storage, a trusted-partition RPC transport, an unwired Cloudflare DO class example, synthetic concurrent/race/negative tests, and updated public Worker import-isolation. No DO binding or live quota: staging must still prove actual cross-isolate atomicity, trusted preauth HMAC key derivation, retry/expiry and isolation before any account release. PR targets integration branch; final Main release once after Hosted CI/Codex review.

> **2026-11-04 STAGING｜DO transport × quota adapter × Owner admission synthetic integration**: Following #132 (candidate core, synthetic concurrency), run end-to-end local tests across injected DO namespace, quota adapter and read-only Owner preflight. Prove 9 concurrent same-subject calls admit 2, different subject keys separate, Owner bucket shared, missing trusted key/backend failure denies before D1/body. Document explicit BLOCKED real multi-isolate Staging acceptance gates including separately reviewed SQLite DO namespace, HMAC trusted subject, live rate/rollback/security UAT; no production D1/Worker/bindings/Owner operations. Merge only with latest-head CI and Codex Review, batch final main release once.

> **2026-11-04 Workers Build follow-up**: Main `e862c6b7352c313e6cf13ab9b2bbc8173af7653f` has Hosted Verify #41686620606 5/5 PASS and Vercel READY, but independent Cloudflare Workers Builds check completed FAILURE (Build ID `7a0ec384-ee66-4657-a0f8-cc4f9e735239`). CI now adds an uncredentialed fixed Wrangler 4.152.0 `deploy --dry-run` build to reproduce local bundling errors without publishing; build-log root cause is unverified. Documentation records diagnostic split and no Cloudflare mutation. This change targets integration branch and requires latest HEAD CI/Codex before any merge.

> **2026-11-04 STAGING｜HMAC preauth partition primitive only (not trusted ingress)**: Following #135 staging `af0ed298669aa2a10f20f69b5782ebdce4ee4e21` with uncredentialed Wrangler bundle PASS and no root cause for remote Workers Builds failure, add dormant WebCrypto HMAC SHA-256 opaque partition primitive from an *already authenticated* gateway subject, requiring nonextractable 256-bit+ signing key. Node/WebCrypto fixed-vector and negative tests, DO namespace routing integration, Worker import exclusion. This does NOT provide gateway attestation/provenance, a real secret, DO binding, deployed quota, Production Auth/D1/Owner or live Staging UAT. Only merge after latest HEAD CI/Codex clean and batch one Main release.

> **2026-11-04 Delivery-first｜Native Owner D1 real workspace**: Based on main b6f5565ad9771ed6642b25dd82ca7df31394b844, add actual browser login client and read-only business dashboard without any Demo mock, guarded by existing native login release checks and D1 principal/role/store/session/schema verification. Root Worker handoff must be included in assets.run_worker_first, maintaining existing Demo when disabled. Add synthetic Owner/manager E2E tests and pin byte hashes. No Production Owner creation, secrets, release switch or D1 writes; task CRUD and real UAT remain necessary. Stop infrastructure-only PRs; review latest HEAD Hosted CI/Codex before merge.

> **2026-11-04 DELIVERABLE｜Native D1 Task Create/Status**: After reviewed #138 integration commit daf06d2c829d032c590fafb907faa62b56f482fd, deliver real Owner/Manager task creation and staff/manager/owner task status changes via dedicated POST /api/task (Session, CSRF, SQL-in-transaction authorization, D1 audit, no automatic retry), plus browser task workflow. Completely disabled unless existing native login release gates AND independent CLOUD_NATIVE_TASK_WRITE_GATE=operator-released are set; no production vars, no Owner creation or secrets change. Synthetic D1 full CRUD/audit/rollback/role tests. Business deployment/UAT and Production D1 writes still require explicit approval. Latest HEAD Hosted CI and formal Codex review, merge once to Main.

> **2026-11-08 DELIVERY PENDING｜Native staff task assignment**: Main #140 merged `9a325ca7bbe4ecf28c499aade2e02cca99e79257`; native Owner/Manager task creation can optionally assign an active manager/staff who belongs to the selected active store. Add role-gated, scoped D1 candidate read, browser assignment selector, and transaction-time assignee authorization with synthetic rollback/revocation coverage. No Production gate, Owner/secret, D1 migration or writes changed. PR's own latest-HEAD Hosted CI and completed formal Codex Review, no unresolved blocking findings and clean mergeability are mandatory before merge. Production login and task writes remain disabled.

> **2026-11-08 DELIVERY｜Task reassignment PR pending**: Main 5a57d0a74675aa59e7320868f83f590ba4b97a1b (#141 merged, Verify attempt 2 success 5/5). Add guarded task.assign for existing pending tasks, exact expected previous assignee compare-and-set, Owner/Manager + active store authorization, transaction-time valid Session/assignee recheck and audit atomicity. Native UI offers reassignment/unassignment. No production gates or data writes enabled; review/Hosted CI on latest PR head mandatory, then batch a single Main release after next slice.

> **2026-11-08 DELIVERY｜Task due-date create/update (PR pending)**: After reviewed #142 integration squash 4d36b9df429154c1fc3c0bd42ea06e8f1cf1c52b, implement optional canonical date-only due_date on task.create, task.due compare-and-set update/clear for pending tasks. Reject invalid Gregorian dates, stale expected value, revoked Manager/store/session; atomic D1 audit, synthetic rollback and browser controls. Production Auth/task gates unchanged and disabled; one final Main release after latest-HEAD Hosted CI and completed Codex review.

> **2026-11-08 DELIVERY NEXT｜Owner native D1 store and ingredient setup (new PR, pending latest HEAD gates)**: Main c1972632e7106cc619ecb498f43b3c7beddbf332 Verified hosted 5/5, Workers Build Success, Vercel Success. Create catalog endpoint and browser forms for Owner-only store/ingredient setup under an independent dormant CLOUD_NATIVE_CATALOG_WRITE_GATE. D1 batch checks active Owner + Session and inserts audit atomically, no schema changes. Production gates remain disabled, no Owner enrollment or Cloudflare action; requires exact HEAD Hosted CI 5/5, formal Codex completed 0 findings, clean mergeability. Batch with purchase workflow on integration then one Main release.

> **2026-11-08 DELIVERY NEXT｜Native D1 full single-item purchase lifecycle PR pending**: Based on Owner store/ingredient setup feature branch, implement staff-created scoped single-line purchase order, Owner/Manager approval/cancel/receive and real stock_moves purchase ledger, atomic D1 audit and rollback, no direct on_hand writes, stale/duplicate receipt protection. Separate dormant CLOUD_NATIVE_ORDER_WRITE_GATE. Imported grouped orders remain read-only. No release Gate, Owner bootstrap, production D1 changes, secrets or schema migrations. Hosted CI 5/5, formal review and clean merge gate required, batch one Main PR.

> **2026-11-08 NEXT｜Native stocktake D1 with snapshot and atomic ledger (PR pending)**: Main #148 merged 4298edcf067cc3ca2fd43c6bb0850d33dc75ab55, postmerge CI 5/5, Workers Build and Vercel successful. Staff creates counts against stock_moves snapshot, Owner/Manager confirmation must revalidate unchanged ledger inside transaction; writes adjustment and audit atomically, no zero-delta move. Dedicated dormant CLOUD_NATIVE_STOCKTAKE_WRITE_GATE. Real D1 UAT, Owner enrollment, Cloudflare activation not authorized. Latest HEAD hosted CI/Codex formal clean needed before merge.

> **2026-11-08 NEXT｜Native D1 repairs staff reporting + scoped manager assignment/closure (PR pending)**: Following native D1 stocktake integrated PR #149 on integration commit 01ea2106209befd148be48f4dfc534c9e27b4523, add dormant gated repairs create/status with D1 atomic audits and stale-status/old-assignee compare-and-set, active manager/staff assignee same-store checks, native browser operations and synthetic role/rollback tests. Requires independently reviewed latest HEAD CI + formal Codex 0 findings and a single Main release. Production Owner/Secrets/login/repair gate remain disabled, no live writes.

> **2026-11-08 P1 LOGIN HARDENING (pending HEAD CI / Codex review)**: Following independent Production Owner=1 readonly Postflight #42483132062, bound native login/logout request bodies by absolute 2s deadline and max 256 chunks in addition to the existing 2048-byte cap; fail closed with generic HTTP 408/400/413 without D1 access, never await a stuck stream cancel. Add synthetic stalled/empty-chunk/malformed/valid input tests and reviewed exact SHA256 inventory. All production gates remain OFF; neither the new PR nor a merge authorizes Secret creation, native login enablement, Cloudflare account writes or real Owner UAT.
> **2026-11-08 P1 BACKUP BEFORE LOGIN UAT (pending Hosted CI/Codex)**: Existing Production D1 encrypted Export refuses enrolled Owner=1; extend it to accept only the strict single audited Owner bootstrap plus empty Sessions/Login Attempts/Business tables, and fully validate SQLite replay, FK, schema, migrations, Owner PBKDF2-100k hash and audit. Synthetic fake transport and negatives. Keep actual remote export gated, manually approved and read/export-only, no Production SQL write, Restore, Worker Secrets, Login Gate or Production enablement. UAT still pending operator-run post-Owner backup + independently authorized Cloudflare dashboard changes.
