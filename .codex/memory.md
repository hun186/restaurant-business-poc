# 餐廳好管家 Project Memory

> 2026-12-17｜#308 main 3f86b66 已部署，主線 5/5、1513/1513，Active Worker 100% 同版（50011658361）、公開唯讀 PASS（50011658563）。依使用者實站回饋，新增／編輯食材表單分離短欄名、輸入範例及 SKU 格式輔助文字，三版同步；Native 保留既有英數 _ - . 規則，Local/Demo 建立允許舊格式故只作建議，真正改碼規則不變。新增可存取提示關聯與前端回歸測試；無後端／Schema／Gate／營運資料變更。待完整 CI、正式 Review 及實機驗收。

> 2026-12-17｜#307 供應商下拉定位修正已合併 main a856c40，候選 CI 5/5 與 Codex clean；主線部署驗證另查。依使用者回饋新增版本資訊低干擾 UI 候選：詳細版本及手動更新移至頁尾預設摺疊；只有確知新版時，原服務狀態列才顯示小型更新按鈕；保留 pending write、dialog、確認及 no-auto-reload 防護。未變更資料／API／Gate，待候選 CI 與正式 Review。

> 2026-12-17｜#306 正式 main 096bbe4，CI 5/5、1511/1511、Codex clean、Cloudflare Active Build 100% 與 main 相符（50006572035），公開唯讀驗證 50006571939 PASS。使用者實站回報供應商清單展開使 Flex 表單欄位底部對齊而上移；本次候選僅共用 UI 定位修正，以 label 作 anchor、清單 absolute 向下浮動，不改後端、資料、Gate 或排序。隔離 Chromium 合成樣式配置 12/12（1280/760/390/320 × panel/grid/batch），非完整三版或真實登入 UAT；待 Hosted CI、正式 Review、合併授權及實機驗收。

> 2026-12-17｜#306 初次整合 CI 5/5 PASS，Codex P2 #4958854136 指出舊 SKU 相容性；定向修正只限制實際變更的新代碼，新增共用契約及本機持久化回歸測試，待新 HEAD CI／獨立複審。未合併、未部署。

> 2026-12-17｜整合 #304/#305：保留雙方候選及歷史；#304 Hosted CI 5/5，#305 原候選 1/5（兩項回歸），本整合修正後重新完整驗收，待正式獨立 Review 與發布閘門。

> 2026-12-17｜食材代碼可編候選：Owner 可修改 SKU，內部 id、歷史關聯、計量單位限制、原有 Gate、權限、CAS 與原子稽核不變；三版同步，舊請求省略 SKU 相容；新增重複、非 Owner、歷史保全及稽核測試。待 npm run check、Hosted CI、正式 Code Review 及現場驗收；未合併、未部署、未寫 Production D1。

> 2026-12-17｜供應商關鍵字搜尋（獨立候選）：三版共用可輸入、可篩選、可鍵盤選取的下拉元件，套用單品項、多品項、歷史進價及有供應商欄位的驗收表單；同門市、同食材優先，去重，允許手動輸入。資料限既有已授權可見歷史及原有進價推薦，不保證完整歷史（原 API 可能限制 500 筆，選單最多 40 家）；無新 API／Schema／Gate，未部署或寫正式資料。待完整 Hosted CI、正式 Review 及手機 UAT；與 #304 獨立分支，合併需重驗共用檔案。

> **2026-12-06｜#294 三版叫貨 UI/UX 原始碼交付完成**：#295–#300 全部正式合併，各 exact HEAD Hosted CI 5/5、Codex Code Review Completed clean。功能候選正式 main `ebc4da7927171b9fb859a8f49ee61e2cd3835c9a`，tree `edbef3ee63bc65e08d1e625e7c754916dfe2eb8d` 同 #300 候選；合併後 Verify #47541107840 5/5，Ubuntu/Node24 1500/1500、0 fail/skip。Local/Demo 共用 escaped HTML adapter，Native DOM adapter，共用叫貨表單、明細/逐列進價、LINE 草稿與 `order-batch-shared.css`；平台原有 modal lifecycle/權限/CSRF/idempotency/receipt/transport 保留。先前隔離 Chromium component probe 18/18 PASS，非完整頁面或正式環境 UAT。停止擴增 #294 UI 重構，#294/#284 仍 OPEN 待 Active Worker 版本、備份回復、PC/mobile/角色及隔離 D1 現場驗收與獨立發布授權。使用者曾回報 capability true，但非新版本部署證據；不自行變更 Gate、部署、寫 D1、發 LINE。

> **2026-12-05｜#294 UI/UX 統一**：#284 9 PR (#285–#293) 全部合併，main `d2dc95d5151179c53fc03be0da7b9d29ba2c1a5e` Hosted #47519688983 5/5；使用者實際回報 batch / priced receipt / price capability true，能看到功能，但偏好 Vercel 操作。新工作 #294 第一階段 Native toolbar/modal/table/row actions，保留原 API/權限/CSRF/Idempotency/receipt、歷史 POB 查詢與單品項；下一階段共用呈現元件。候選需 Hosted CI、正式 Codex、browser UAT；不操作正式部署/Gate/D1。#284 仍需既有現場證據。

> **2026-12-05｜#284 工作台已合併**：#290 exact HEAD `0f4a01a5e8239d5fad6a9f70a1557fc5bc4d804c` CI 5/5、正式 Codex clean、Squash Merge main `93ee8cd7ca103b4afce4992535e42640a05d306f`；整合 Native 多品項、LINE 與 default-off capability，未部署/啟用。#291 原整合 HEAD `f8f2a9a2659370de3be95b349a9703bf5e8d0ae2` Hosted 5/5，現再整合 #290 main、精確 pins；#292 stacked HTTP 5/5，待合併前置與最新 HEAD 重新驗收。逐品項價格 UI、正式 UAT 待完成。

> **2026-12-05｜#284 進價交易與工作台**：#289 exact HEAD `7fe2338d6b7bc4a5f02c993f16f43dcd7d6dcc42` Hosted 5/5、正式 Codex clean、已 Squash Merge `edfef86b5d22421f31a54b93ad9e2a6ddb44254a`，post-merge #47510484449 5/5 PASS。#290 修正 status exact contract、已 retarget main，待最新 CI/Review。#291 原 HEAD `b21a324267db47b03c7b8befe563bb52c7168383` Hosted 5/5 PASS，整合 #289 main 與 pins，進價仍 internal opt-in default false。後續 HTTP/界面需既有價格 gate，無正式資料異動或部署。

> **2026-12-05｜#284 工作台整合前置**：#288 exact HEAD `3f8a1099ccaae1ce8cd1b91db9d254f69d6c4442` Hosted 5/5 PASS、Codex completed 0/0，已 Squash Merge main `429e9af38d73b99ba0de6ee2e6dc91ad91bcc740`。#289 原 stacked HEAD Hosted 5/5，合成 create/change Worker 路由、保留原 lifecycle HTTP 與測試、重驗 pins；待正式 Review。#290 原獨立 UI 元件 Hosted 5/5，待接入 owner-app，無正式 D1/Gate/部署。逐品項進價與 D1 UAT 尚待補齊。

> **2026-12-05｜#284 Native HTTP**：#287 exact HEAD `4a93f6bf26dd63af6acc41eb6a208e285d40008c` Hosted 5/5 PASS、formal Codex 0/0，Squash Merge main `37ebfff6444468ec9693cbb4b8d44f82c76eb694`；合併後 CI 待驗。#288 原 HEAD `fd10d46ec9bb0ceda023549c8406762448840a87` Hosted 5/5 PASS、formal Codex 0/0，整合 #287 main／pins 後須重驗。#289 stacked lifecycle HTTP 原 HEAD Hosted PASS，待 #288 main 後整合兩路由與 pins。未操作 Production D1/Gate/部署；驗收逐項進價仍待補齊。

> **2026-12-05｜#284 整單交易**：#286 exact HEAD `056132a00611d9d4e8a454532eb76e446a3376cb` Hosted 5/5 PASS、formal Codex completed 0/0，已 Squash Merge main `2064962cc29b6173674ce8d3d44c546406519322`，合併後 CI 待驗。#287 原 HEAD `105aeeae492fa1d84d730c911a6797ff87582701` Hosted 5/5 PASS，整合 #286 main、保留 lifecycle 核心與測試原始 bytes，重驗 pins／CI／正式 Review。未接公開寫入、未操作 Production D1/Gate/部署。

> **2026-12-05｜#284 供應商分單進度**：#285 最新 HEAD `9a7ff74ac362ee9b4c747775a66507217f5e107b` Hosted 5/5 PASS、正式 Codex completed 0/0，已 Squash Merge main `d3a6551a5307ecc36cf2a6b428339334bfa720d9`；合併後 CI 待驗。#286 原 HEAD `dc5a9de7aae4bf198666d74c0e8b723a8f699b79` Hosted 5/5 PASS，現整合 #285 main、保留交易核心與測試原始 bytes，重新驗證完整 SHA pins；尚未合併或接入 HTTP，無正式寫入/部署。後續：獨立預設關閉 batch gate、Native HTTP、整單狀態、LINE UI。

> **2026-12-05｜#282 已合併、#284 廠商叫貨單與 LINE 功能差異**：#282 Squash main `71272ca6187b8762e7e66c27fae87ad839e2f9c3`，合併後 Verify #47496870736 5/5 PASS。使用者要求 Cloudflare 補齊 Vercel 供應商分單／LINE。此候選增量先提供 Native 真實 D1 GET-only 供應商建議及完整廠商單（現有 order gate、角色與門市、Staff 自建單、日期有效、無進價揭露、全單完整性與稽核人工確認）；新寫入、UI、正式部署仍待後續。最新 HEAD CI/Codex 必須通過；本地 clone DNS 不可用，未跑完整本地 npm check。無正式 DB/Gate/Secrets/部署操作。

> **2026-11-12 PR #172 原子密碼復原整合（新 HEAD CI/Review 待驗）**：已停用不確定原子性的 REST D1 batch 寫入，加入只供 Windows 本機 Wrangler 使用、指向既定 Production D1 remote binding 的隔離 Worker；以 Worker D1 `db.batch()` 原子更新既有 Owner 密碼、撤銷 Session、寫稽核。已補 SQLite 合成回滾／本機來源拒絕測試、文件、SHA256 closed inventory；與 main #173/#174 合併。這**不是**正式 D1 寫入、正式部署、Owner 實機 UAT，須最新 HEAD CI 與 Codex Review，不能提前放行。

> **2026-11-11 Current Focus｜Native Owner password-change result confirmation (本 PR，待 Hosted CI/Codex)**：前一 #173 已 Squash Merge main `27808d3d0d2a792eb92f7176fdba7297a58ad7a2`，最新 HEAD CI 5/5 與正式 Codex Review Completed／0 findings。正式 `owner-app.js` 的密碼更新流程，從僅確認 HTTP 200 改為還需後端 `code:'OK'`（對應已存在的 `nativePasswordChangeHttp` 契約）並先檢查 authEpoch/CSRF，再清除表單與顯示成功；異常 200 一律不誤稱已完成。新增真正 handler 的合成 VM 測試涵蓋錯誤 200、成功與舊 Session 遲到回覆；同步封閉 SHA256。僅前端／離線測試，未修改 Cloudflare Worker、Schema、Production D1、Secrets、Gates 或部署。新 PR 須最新 HEAD Hosted CI／正式 Codex Review／clean Gate 方可 Merge，正式 Owner UAT 仍在 #153。

> **2026-11-11 Current Focus｜Native Owner logout password DOM hygiene (本 PR，待 Hosted CI/正式 Codex)**：獨立修復 `owner-app.js` 登出及 Session 失效時，已輸入但未送出的目前／新／確認密碼可能殘留隱藏工作台 DOM 的問題；立即清空密碼輸入、移除舊內容及重設登入表單，並新增 VM 合成測驗證 `showLogin` 與登出網路請求前清除順序。僅正式 Owner 靜態前端與測試、SHA256 Pin；不觸碰 Cloudflare Worker、D1、Schema、Production Vars、Secrets、Gates 或部署。必須完成最新 HEAD Hosted CI、正式 Codex Review、clean Gate 才可 Merge；瀏覽器實機 UAT 仍待 #153。

> **2026-11-10 Owner-readonly evidence failure（本 PR 待驗）**：#42742857454 真實 manual GitHub Action 於 `cloudflare-prod-owner-readonly.mjs inspect` 返回 `E_PRODUCTION_OWNER_READONLY`；前置部署 SHA、Wrangler、設定 PASS，**Owner 數量/資料庫狀態未確認，任何 Production Write 都不准開始**。改為 fail-closed 靜態 allowlisted `stage`，合成測不得輸出任何 D1 私有資料。需要合併新 PR 後再次唯讀 Action，之後按實際 Stage 區分修復或現場狀態調查。Cloudflare Login 和五種寫入 Gate 保持關閉。


> **2026-11-10 Current Focus｜Native Owner async stale-auth safety（本 PR 待 Hosted CI/Codex）**：前一 #163 已合併 main `c9e2e6812b5bb596ef8201981f07bdf18818e380`，Postmerge #42729177787 5/5 PASS。使用者暫無法實機，先完成 Owner UI 五類寫入的 authEpoch/CSRF 與 view revision 防重入：新身分登入、登出或 showLogin 時 Epoch 更新；已送出的舊請求不能以遲到 401 踢掉新登入，不能以舊成功 refresh 新身分資料；舊 DOM 控制項不得切頁後再發送。直接執行真實 UI 寫入函式的 Node VM 合成測；另更新閉合 SHA。仍待最新 HEAD CI 5/5、Codex 複審 Completed、全部 Thread/clean Gate。無 Production 資料、Cloudflare Secret/Vars/Gate/Schema/部署異動；真實 UAT 留 #153。


> **2026-11-10 Current Focus｜Phase 4A 三平台 CRUD 一致性（本 PR，CI/Review 待驗）**：#161 D1 CRUD backend 與 #162 Native Owner CRUD UI 都已 Squash Merge；main `a488764ce68f0ea12e3b66ab4d18c6fe044e98ae`，Postmerge Verify #42726379418 completed/success。此階段先修 Vercel Demo create 未套 shared command contract／重複門市及 SKU、Demo 已停用門市不可更名（本機/D1 可更名）的行為差異，使用 VM/browser synthetic + SQLite + Worker D1 adapter 三路回歸驗證，更新 SHA256 pin。**不得將 synthetic CI 宣稱 Production UAT**。Owner 實機登入／登出／Session 401、active Worker/Asset SHA、正式 Gate 仍待業主操作；本階段不碰正式 Cloudflare Vars、Secrets、D1 Schema、部署或資料。最新 HEAD Hosted CI + 正式 Codex Review + Merge Gate 全過才能合併。


> **2026-11-09 Current Focus｜正式 Owner 表單 label 與控制項修正（PR 待 Hosted CI/Codex）**：PR #157 已 Squash Merge 主線 `3ec68a3506bca5c53e30956ceddc295b2c94db22`，補齊已載入資料本機分頁。接著發現正式 D1 新增門市／食材、工作、叫貨、盤點、維修表單的可見 label 與控制項被當成相鄰 flex items，易產生錯位且缺少語意關聯。本次以共用 labeledField 將 input/select/textarea 內嵌於 label，補靜態回歸、CSS 與閉鎖 SHA；不改 API/Worker/Cloudflare Gate/D1。正式 Owner UAT、資產版本與 Session 撤銷仍待實機。未完成 HEAD Hosted 5/5、正式 Codex Review、Clean Gate 前不可稱已合併。


> **2026-11-09 Current Focus｜Native Owner 已載入資料分頁（開發／PR CI-Codex 待驗）**：以已合併 #156 的 main `239e8da8ea345b5b5555e4ad2ef1f971162e0480` 為起點，獨立 PR 新增九種中文清單共用的 25／50／100 筆本機分頁、搜尋歸零、空結果與頁邊界合成測試。資料仍限制最多 500 筆、只針對已授權且載入的資料；不新增後端查詢／寫入，不改 Worker、Cloudflare、D1、Secret 或 Gate。正式 Owner 視覺／Session UAT 尚未完成；CI、正式 Codex Review、Clean Gate 未確認前不能稱已合併或發布。


> **2026-11-08 NEXT｜Public Owner assets one-click read-only check (PR pending CI/Codex)**: Following #155 Main squash `85be34228f9877934cee5ba519b5eb5dab21c979` (postmerge Hosted 5/5 and Workers Build pass), add Windows PowerShell 5.1 + BAT synthetic-safe GET-only public attestation. Check exact four Owner asset files against local checkout SHA256 with CRLF normalization and check native status demo/login false/five business gates false, no cookies/tokens/POST/D1. This is not active Worker Git SHA, real Owner Login/Logout UAT, responsive browser acceptance or production release. Latest HEAD Hosted 5/5, formal Codex 0 Findings and clean gate before merge; real remote execution by operator only.\n\n
> **2026-11-08 NEXT｜Native Owner D1 readable tables (PR pending Hosted CI/Codex)**: Main #154 merged 8403612803a6e81253a325821771455a7fb1175b. New front-end only: nine entity-specific Chinese column allowlists, stock threshold warning from actual D1 ledger values, status translation and scoped, in-page search of up to 500 already loaded items. No new API/schema/DB/Worker, no Cloudflare Vars/Secrets, native login or business writes, no fake Demo; Owner real-browser UAT, active Cloudflare version and session-revoke test remain pending. Do not merge until latest HEAD CI, completed formal Codex Review, resolved findings and clean gate.\n\n
> **2026-11-08 Issue #153｜Native Owner UI parity PR (pending)**: Desktop/mobile sidebar navigation, brand topbar, role/identity, status/empty state and disabled-gate disclosure are being updated only in native Owner static assets. No Demo mock, storage spoofing, API/Worker/Schema change or production setting. Must verify hosted HEAD CI, formal Codex review, Cloudflare release config/Vars safety and real browser/login UAT before delivery; do not claim production deploy or UAT.\n\n

> **2026-11-03 NEXT｜Share dormant admin v1 path-only rule (new PR pending Hosted CI/Codex)**: Following #122 Squash Merge main `6c1745521e69d87a0b8034868105374335a40a34`, both dormant decoder and synthetic Owner preflight now call `validAdminPathV1` to prevent future route divergence. Reject alternate path/query/fragment and URL username/password; preserve HTTPS/Origin's own 403 rejection semantics. Synthetic tests prove malformed userinfo is refused before body/quota/D1 and release contract explains URL normalization caveat. No actual admin endpoint, Worker import, backend quota, Production D1 write, Owner or Restore. Require own latest HEAD Hosted CI/Codex zero unresolved + clean gate; Vercel Preview remains disabled.\n\n
> **2026-11-03 NEXT｜Native admin early unusable-body guard (PR pending Hosted CI/Codex)**: Main after #121 merged `54135d5de67bffd0e9b3f8ff288a94c508752083`. Dormant Owner preflight now refuses null, already consumed, locked or throwing body interfaces before the preauth quota and D1 identity lookup; never reads payload, stays limited to synthetic checks. Add no-DB/no-quota regression, update pinned SHA256/docs. Does not approve live quota, Worker admin API, production Auth, Cloudflare/D1 writes, Owner enrollment or Restore; formal HEAD CI/Review/Clean required.\n\n
> **2026-11-03 NEXT｜Native admin decoder malformed stream/header fail closed (PR pending CI/Codex)**: Based on merged #120 main `ef6869a45396497b3810ca84055445eeafffa343`, harden internal request parsing so throwing Origin/Content-Length getter, request body/getReader, malformed stream chunk or cancel/release cleanup return generic input error without uncaught secrets/diagnostics. Add isolated synthetic tests; maintain SHA256 pins, production Worker import isolation and release contract. This does not enable public admin API, quota backend, D1 write, Owner enrollment or Restore; 5-PR-per-round upper bound authorized, but every Merge requires verified latest HEAD Hosted CI, completed formal Codex review, clean gate.\n\n
> **2026-11-03 NEXT｜External atomic quota adapter (PR under Hosted CI/Codex review)**: At prior main `a4b20e04d04dd2840afed5d1434c48c70d47b256` (#119 postmerge Verify #41618866274 5/5 PASS), add an internal-only `createExternalNativeAdminQuotaV1` contract. Reject malformed scopes/actor IDs/extra fields/aborted signals/nonboolean backend results, pass only reviewed fields to injected `consumeAtomic`, test fail-closed behavior and preserve Worker import isolation. There is NO production quota implementation, trusted preauth source key, Cloudflare binding, D1 write, Owner action or new admin API. Vercel Preview Deployments disabled by previous settings request; merge-only Production build policy. New PR requires latest HEAD Hosted CI, Codex completed with no findings, clean mergeability.\n\n
> **2026-11-03 NEXT｜Native admin shared header contract, new PR (Hosted CI/Codex pending)**: main verified at `6d42fe0199979946a7941c4ccb25dc21992693f6` (#118 merged, Main Verify #41614828595 5/5 PASS). This isolated change unifies the dormant bounded decoder and Owner/quota admission behind one fail-closed `validAdminBodyHeadersV1` policy for Content-Type, Content-Encoding and canonical declared Content-Length; synthetic regression proves malformed headers produce no body consumption, quota or D1 queries. No public Worker import, production account API, Cloudflare setting, Production D1 mutation or Restore. Requires new HEAD Hosted CI and formal Codex Review before merge. **Vercel policy**: earlier project setting request disabled Preview Deployments; preserve only main-merge production updates, do not assume the Vercel response verified persisted field or any remote deployment.\n\n
> **2026-11-03 Dormant native admin cheap header envelope (new PR; CI/Codex pending)**: #117 Squash Merged main `7b5b9560588d3ec4c1c59b48f38c739cc4fb00c2`; postmerge Verify #41613772440 succeeded 5/5. The new synthetic-only admission revision validates Content-Type JSON/optional UTF-8 charset, rejects any Content-Encoding and malformed/oversized declared Content-Length **before** quota or D1 read. It imports the parser's shared 2048-byte constant and adds malformed-header zero-side-effect tests. This is not body-size proof or an HTTP route. Public Worker remains 503, Production Auth disabled and Preview OFF; no Cloudflare or D1 writes. Latest HEAD Hosted CI and formal Codex Review are required before merge.


> **2026-11-03 Exact v1 admin route guard (new PR; CI/Codex pending)**: #116 was Squash Merged as main `bb0826a7e4e82305d9eb2c7ded4e3cdfb6261c20`, and postmerge Main Verify #41612626525 passed 5/5. This isolated PR requires exact `/api/admin/account` (no query, fragment, trailing slash or encoded alias) in both synthetic request parsing and Owner admission; off-contract URLs reject before body/quota/D1. No public route or Worker import, Cloudflare deploy config or D1 write. New HEAD Hosted CI and formal Codex Review remain mandatory before merge.


> **2026-11-03 Dormant admission watchdog (new isolated PR; CI/Codex pending)**: #115 is already merged at main \`a351d180d10b87cb84e4031623a88a1af4e4b280\` with main Verify 5/5 PASS. This branch bounds the complete non-mutating preflight (preauth quota, D1 identity read, Owner quota) by 2000ms; an optional AbortSignal tells a cooperative quota backend to stop, and late async completions cannot advance to another admission stage. Synthetic tests cover never-settling quota/D1, late completion and no D1 writes. The public Worker remains 503, Production Auth disabled, Preview OFF. Neither remote quota cancellation nor staging/production readiness is verified; new HEAD Hosted CI and formal Codex Review are required before merge.\n\n
> **2026-11-03 Dormant Native Admin Owner Admission（本 PR，待 Hosted CI / Codex）**：接續已合併 #114 main `2f33102f9ae6b0ab80f2e5f4831540edf4f984fb`，建立 `test/native-admin-owner-admission-20261103`。獨立新增 `cloudflare/native-admin-admission-internal.mjs`：雙重 test Gate、不讀取請求 Body、必須外部提供嚴格布林型預認證 quota（缺失 503、拒絕 429）、再以既有 `loadPrincipal`／`authorizedMutation` 驗證 HTTPS、Same Origin、有效 Owner Session 與綁定 CSRF，接著執行 Owner scope quota。各階段失敗不回傳 Cookie、Token 或 SQL，不能執行 D1.batch；合成測 Owner/Manager/Staff、過期與撤銷 Session、異常 Origin/CSRF、quota failure/deny、全部五種操作及原 Worker 503。這**不是可部署的 quota 或新公開 API**：需要獨立共享限流服務、身分／邊界驗收、交易內二次檢查與正式上線審批；未操作 Cloudflare、Production D1、Owner、Restore，Production Auth disabled、Preview OFF。需最新 HEAD CI + 正式 Codex Review 完成、無阻擋 Finding 才可 Merge。


> **2026-11-03 Native Admin stream resource budget（新 PR，CI/Review 待驗）**：PR #113 已 Squash Merge main `bec1750240116adb86144aff8456913e9ab23c81`；第一輪 Codex P2「零長度 chunk 無界累積」已改固定 2048-byte buffer、合成負測與閉合 SHA256，HEAD CI 5/5 + Codex re-review 0 new findings，原 Thread resolved。新工作 `fix/native-admin-stream-budget-deadline-20261103` 限縮**未發布**讀取器讀取總期限 2000ms（計時不因後續 chunk 重設）、4096 chunks 上限，合成測 stalled stream/zero-byte flood/正常有限空片段，未從 Worker import、不打 D1。仍需正式 Owner/Session/CSRF、Rate Limit、Response secrecy、Staging UAT、Production 授權才能發布；CI/Review/合併狀態不可提前宣稱。Production Auth disabled、Preview OFF，沒有生產 DB/Owner/Restore/部署變更。


> **2026-11-03 Native Admin v1 parser（本分支，CI / Codex Review 待查）**：從已合併 #112 的 main `0143a9b52515f6981cc68f57b21db154d0c905fd` 建立 `feat/native-admin-v1-bounded-request-parser-20261103`。純隔離模組新增 2048-byte bounded body/UTF-8/JSON exact-key/type/UUID、HTTPS/POST/Origin/Content-Type 前置解析，僅合成負測；公開 Worker 不匯入，預定帳號管理路由仍 503。同步更新閉合 SHA256、隔離驗證與 release 契約。尚無 slow-drip deadline、Rate Limit、Owner/Session/CSRF/RBAC 的正式 HTTP 整合，Production Auth disabled／Preview OFF，未授權任何 Prod D1/Owner/Restore/部署。本 PR 最新 HEAD Hosted CI 與正式 Codex Review 必須完成，且 clean Gate 才可 Auto-Merge；不可將 PR 合成 PASS 當成正式營運授權。


> **2026-11-03 Native Account Admin v1 機器可讀契約／RBAC 驗證（新 PR 待 CI/Review）**：接續已合併 #111 main `875879ffdbf25da21d4fb1748ec6d4cc9433ce13`（公開 Worker 相依隔離＋預定 Admin 路由 503/no D1）。本分支 `test/native-account-admin-v1-contract-rbac-20261103` 新增 `docs/native-account-admin-api-contract-v1.json`：五個 D1 內部帳號 Action 的 exact keys/types、Owner-only、Session 全撤銷、安全 Audit、預定 `POST /api/admin/account`（**設計候選，沒有公開路由**）、2048-byte HTTPS/Origin/CSRF 設計條件，明示 Production Gate 未授權。新增合成 RBAC × 各操作矩陣：Manager 即使有門市授權、Staff 都不得修改；Owner 操作成功才撤銷雙 Session/記錄稽核；負向型別不造成 D1 Side Effects；密碼更新同樣不可由 Manager/Staff 執行。新增候選 URL 在 Disabled/Preview 即使 synthetic gates 被注入仍 503/no D1 的測試；文件與 Reviewed SHA256 同步。Production Login disabled、Preview URLs OFF，不使用 Zero Trust，沒有 Production D1／Owner／Restore 或新 API。最新 HEAD Hosted CI 與正式 Codex Review 需 completed/zero findings、clean Gate 才 Merge。


> **2026-11-03 公開 Worker 與 Dormant D1 Account Admin 隔離 Gate（新 PR 待驗證）**：先前 PR #109/#110 已提供完全 dormant D1 password/role/active/store synthetic transactions；最新 main `2a8d08127d2e1d8175cbe236885abdc35db0ca11`，Hosted Verify/Workers Build 已成功。這一輪新增 `tests/cloudflare-native-account-release-isolation.test.js`：以保守靜態 ESM 依賴掃描遞迴驗證 `cloudflare/worker.mjs` 不會直接、間接、re-export 或 dynamic import 內部 account-security/access modules；用 synthetic POST 模擬管理 API 路徑，確認 Production 與 Preview 即使人工注入 test Gate 都一律 503、沒有 D1 Query/Write，並確認 production config 不包含 internal Stage 或正式 Login Gate。新增 `docs/native-account-admin-release-contract.md` 說明未來授權矩陣、環境/部署 Gate 與獨立正式放行證據。仍不使用 Zero Trust、不啟用 Production Login/D1 Write/Owner/Restore，且任何綠燈都不能視為真實 D1 Admin API 已可用。待 latest HEAD Hosted CI、正式 Codex Review、clean Merge Gate 才自動合併。


> **2026-11-03 Cloudflare D1 帳號角色／啟用狀態／門市權限交易（待 PR CI/Review）**：接續已合併 #109 `d7e08ed7c87b20080729580eb7be37f70f20ffd5`（D1 內部密碼輪替）。新分支 `feat/internal-d1-account-access-session-revoke-20261103` 新增獨立 `cloudflare/account-access-internal.mjs`，只限合成測試專用雙 Gate `CLOUD_AUTH_PHASE=preview-readonly` + `ACCOUNT_SECURITY_STAGE=internal-test-only`；絕不匯入公開 Worker／不開放 API／不加 Cloudflare 設定。Owner HTTPS Session、POST、同來源 CSRF、v3 Schema 防護；D1.batch 內先以 actor-role/session token+CSRF+TTL、target role/active 快照與有效門市關聯 SQL guards 寫安全稽核 `revoked_sessions`，再執行 `user.role`、`user.active`、`user.assign-location` 或 `user.unassign-location`，最後撤銷所有目標帳號 Session。重複操作 409 no-op；角色／狀態不得自行降權／停用，最後有效 Owner 降權有額外 SQL guard，並檢查交易內競態。Synthetic SQLite/D1 v3 tests：多 Session 撤銷、停用／啟用、門市新增及撤銷、重複 no-op、非 Owner/CSRF/Stage 拒絕、actor/target/門市競態及交易失敗 rollback。沒有正式 D1 寫入／Owner 開通／Zero Trust，Production Auth 保持 disabled。必須經最新 HEAD Hosted CI 5/5、正式 Codex Review Completed/zero Findings、clean Gate 才可合併。


> **2026-11-03 D1 Native 帳號密碼輪替＋Session 撤銷（內部合成實驗）**：接續 #108 main `6e5e3adb5e5217c3036fa37059a6e1281f89d051`，本分支 `feat/internal-d1-password-rotation-session-revoke-20261103` 新增 `cloudflare/account-security-internal.mjs` **未匯入 Worker、沒有公開 HTTP Route**。測試專用雙重 Gate（`CLOUD_AUTH_PHASE=preview-readonly` 且 `ACCOUNT_SECURITY_STAGE=internal-test-only`），必須有效 HTTPS Owner Session + Same-Origin/CSRF + schema v3；D1.batch 先寫入不含 Token/密碼的撤銷筆數 Audit，再校驗原憑證及 Owner Session 更新 PBKDF2 Hash，最後刪掉目標帳號全部 Session。SQL 在 batch 內重新驗證 Actor Role/Session TTL、Target active/舊密碼快照；測試涵蓋正常雙 Session/自己改密碼、Fail-Closed Gate/CSRF、競態（改角色、撤銷 Actor、目標密碼已輪替或停用）、Batch 失敗 rollback。**僅 Node SQLite/D1 合成，不使用 Cloudflare 真實 D1，也不啟用 Production Auth、Owner Enrollment、寫入、Restore 或 Zero Trust**。正式原生密碼管理 UI/業務 API 與部署驗收另案設計；PR 依 Hosted CI/Codex 最新 Head Gate。


> **2026-11-02 Local account Session revocation audit（待 CI/Review）**：G0 Preview OFF、Demo GET/HEAD 已完成，main `1d42df30301919408c174a639e3839340cdd34d3`（#107 CI/Cloudflare Build SUCCESS）。本分支 `fix/audit-account-session-revocation-20261102` 沿用既有本機 SQLite 交易，為 `user.role`、`user.active`、`user.password`、`user.assign-location` 集中使用 revokeAccountSessions 並在 Audit `detail.revoked_sessions` 寫實際撤銷筆數，無密碼/Token 資料。HTTP + SQLite 合成測試涵蓋門市授權、冪等不重登、角色降權、同一使用者兩個 Session 在密碼重設後全面撤銷、舊密碼失效、新密碼有效、停用撤銷、稽核不外洩。Production Worker 原生登入仍 disabled、D1/Owner/Restore 未操作；不使用 Zero Trust。不等同 D1 原生帳號管理已上線。PR 須 Hosted CI/正式 Codex Review/Clean Gate 才可 Merge。


> **2026-11-02 Native Logout audit expiry race（PR 開發中）**：PR #106 已 Merge main `4df45e17fc2fced8ee01d46ab8dff5c8a8c6a4a5`，合併後 CI 5/5 PASS。本輪修補 dormant `revokeD1Session` 在 loadPrincipal 和 D1 batch 間 Session 恰巧到期可能仍寫出 `auth.logout` 成功紀錄的邊界：batch 的稽核 INSERT 和 Session DELETE 均使用相同 UTC ISO now cutoff；保留正常退出、到期/先被他方撤銷、batch rollback 的合成 SQLite/D1 測試；未打 Cloudflare D1，不啟用 Zero Trust、Production Login、Owner 或 Restore。需最新 HEAD CI/正式 Codex Review/clean Gate 再 Merge。


> **2026-11-02 下一階段原生 Session HTTPS fail-closed（待 CI/Review）**：最新 main 2c8c587d9876ebd7c9a6b85bdb1c0ac17e5a77af（PR #105 已完成並主線 CI 5/5、Workers Build PASS），Cloudflare Demo/Preview OFF 與 Active Build 主線前一版本已由使用者獨立驗證。未使用 Zero Trust，Production Native Login 仍 disabled。新分支 fix/native-session-require-https-20261102 在 dormant `auth-core.mjs loadPrincipal` 入口明確拒絕非 HTTPS 或 malformed request URL 的 Session，即使非瀏覽器自行附帶 Secure Cookie；在任何 D1 查詢之前 Fail Closed，擴充合成測試涵蓋 HTTP/不合法 URL、原生身份 API 401、HTTPS 正常、零 SQL 查詢，更新 SHA256 守衛。完全不涉及 Production Login/Owner/SQL Write/Restore。待最新 HEAD CI/Codex/clean Gate 後才可合併。


> **2026-11-02 Native Auth RBAC fail-closed 補強（待驗證）**：既有 G0 Preview OFF/Active Version 100%+Main SHA PASS，Windows GET/HEAD Demo 由使用者回報 PASS。使用者不使用 Zero Trust，未授權 Production Login/Write。本次 Branch fix/native-auth-malformed-location-fail-closed-20261102 只在 dormant auth-core 將異常門市資料拒絕整個 principal，且 scoped hasAccess 遇格式異常一律 false（含 owner forged principal）；補離線合成測試、更新 exact-byte SHA256。提交後須 Hosted CI、正式 Codex Review、Clean Gate；不更動 Production D1、環境變數、部署配置、Owner、Restore。


> **2026-11-02 Cloudflare Preview 關閉與 GitHub 同步（本 PR）**：使用者已在 Cloudflare Domains 手動關 Preview（Production workers.dev 保留），並提供 Settings → Builds → Previews Base 的 OFF 截圖；不使用 Zero Trust 或綁信用卡。此前 main `7edd2828f45a41406d0a72f399154a889c6aa12f` 的 `wrangler.jsonc preview_urls:true` 有重開風險。本 PR 改成 false，保留 Production demo、Auth disabled、D1 綁定，補回歸、static preflight 和 SHA 閉鎖。此 PR merge 可能引發 Cloudflare 自動 Production deploy，必須維持完整 CI/Codex/部署安全門檻；操作者 Dashboard 改動未被新的 Cloudflare API 驗證。不得啟用 Zero Trust、Production Login/Write、Owner 或 D1 Restore。


> **2026-11-02 G0 Version/Build 遠端驗收完成；準備 Worker Entry Points ReadOnly 分層檢查**：操作員 Run #41451512264 completed/success，實際 log JSON `G0_ACTIVE_DEPLOYMENT_BUILD_READONLY_PASS`，active 100%、Version-to-Build=true、main SHA 5cf9ac2d2b9ebbdbea24cca9e614836ed8681189 匹配。其他 public hostname version、Access、Staging live、release 仍 false。新分支 `feat/g0-scoped-workers-dev-preview-readonly-20261102` 預計於既有 G0 exposure inventory workflow 增加主線人工模式 `CHECK_G0_WORKERS_DEV_ONLY`：只用 Cloudflare Workers Scripts Read 查 Worker scripts 與指定 subdomain enabled/previews_enabled，避免初次就要求 Zone/Routes Read；完整 `CHECK_G0_READONLY` 保留。所有 Access/Custom Domains/Routes/Client URL Version 未驗仍 false；無任何 Production D1/Cloudflare 寫入。只在本 PR HEAD CI/Codex/clean 完整過關才可合併。


> **2026-11-02 G0 第二次實機 HTTP_STATUS（未完成遠端驗收）**：受控手動 Cloudflare 唯讀 Run #41447620360 使用 main b810c6d3aa16e85a852cfc6c65835410949ba891，已通過 LOCAL_CONFIG，但 Cloudflare API 回傳非 2xx，統一輸出 HTTP_STATUS；原始 GET 類別與 status 不明。現在擴充既有 PR #102，同一 G0 fail-closed 安全診斷任務，依 DEPLOYMENTS/BUILDS 和 401/403/404/429/5XX/OTHER 產生定值錯誤階段；不輸出 body/token，增補負測、closed SHA256。官方 Cloudflare Workers Builds API 要求 user-scoped Token（account-scoped 不支援），兩 GET 分別需 Scripts Read / CI Read。無 Secret 明文/新 API/Cloudflare 修改，PR 最新 HEAD Hosted CI/正式 Codex Review 才可 Merge；此前因審查額度不足導致 Review failed，不可繞過。


> **2026-11-02 G0 Workflow LOCAL_CONFIG 實機失敗（待人工 Secret 核對）**：main b810c6d3aa16e85a852cfc6c65835410949ba891 的 manual Run #41420086497 顯示 LOCAL_CONFIG。Repo `wrangler.jsonc` 關鍵欄位吻合；最可能是 GitHub `cloudflare-g0-readonly` Environment 的 `CLOUDFLARE_ACCOUNT_ID` Secret 未設定／不正確。未能讀取 Secret 實際值，不得假裝已確證。新分支 `fix/g0-local-config-safe-diagnostics-20261102` 僅增加 ACCOUNT_ID_MISSING / MISMATCH 安全分類與合成測試，保留 Fail Closed 和不回顯值；不修改 Cloudflare，不查寫 D1。PR/CI/Codex/merge 須核實。


> **2026-11-02 G0 維護 PR（未合併）— Build 來源擁有者 Fail Closed**：PR #100 已 Merge、main 28a405fce89e972fbcd092ea2cf7830f7577c925、postmerge Verify #41409626280 success。檢查 Cloudflare Workers Builds 官方回應顯示 `build_trigger_metadata.provider_account_name` 為 GitHub Repository 擁有者／Namespace，原 G0 檢查只有 repo_name/branch/commit_hash，未防同名 Fork 來源歧義。新分支 `fix/g0-active-build-repo-owner-provenance-20261102` 明確要求 `provider_type=github`、`provider_account_name=hun186`、repo/branch/commit 皆匹配，缺少 Owner 一律 BUILD_SOURCE fail closed；新增合成負測及封閉 SHA256。未觸碰 Cloudflare/DB/部署，不宣稱遠端驗證完成；新 HEAD 需 Hosted CI + 正式 Codex Review 才可 Auto-Merge。


> **2026-11-02 Current Focus — 公網 Worker HTTP 已實機 PASS，開始 Active Version→Build Commit 唯讀驗收**：操作員透過 Windows PowerShell 執行 `run-cloudflare-public-readonly.bat`，真實回報 `PUBLIC_WORKER_READONLY_HTTP_PASS`、`demo_http_verified=true`、`d1_schema_contract_visible=true`、`mutation_routes_fail_closed=true`、`production_ready=false`、`production_write_performed=false`。已由 GitHub Issue #34/#42 記錄。當前 main `e827b8e8b145e8ec0425358174caf22de3b1021e`、Main Verify #41405769556 5/5 PASS、Worker Build SUCCESS；Worker Active Version 與真正 deployed Git Commit、Access Policy 和 Staging Live 尚未證實。本 PR 分支 `feat/g0-active-worker-version-readonly-20261102`：新工具 + GH 手動 main-only Protected `cloudflare-g0-readonly` Workflow 用 Cloudflare GET deployments + GET builds?version_ids，嚴格驗證最新部署 100% 單版本且版本專屬 Build 成功、Repo/Branch/main Commit SHA 一致，保留公開網址版本、Access 和 release false。Existing Read Token 可能還需 `Workers CI Read` 最小讀取權限；需要人工環境許可，GitHub Connector 不可讀環境 Secret。通過 Head CI/Codex/Clean AutoMerge 仍不代表 Cloudflare 遠端 API 已實機 PASS。Production Auth disabled、Owner0、加密 C/D 雙實體磁碟備份已實機驗證；不執行 Production SQL Write/Restore 或另建 D1。

> **2026-11-02 Latest operator public HTTP result — Windows PowerShell Stage API_HEALTH=REQUEST_UNAVAILABLE**：PR #98 main `de6ca259ff498d451df734b1f4fd4b97055ad78b` 已由使用者本機重跑，顯示 `Node.js 22.13+ not found; using built-in Windows PowerShell (GET/HEAD only)`，接著 `PUBLIC_WORKER_READONLY_FAIL stage=API_HEALTH detail=REQUEST_UNAVAILABLE`。已成功執行 PowerShell，但第一個 GET 未收到 HTTP response，原因尚未辨識，不能宣稱 Cloudflare Build/deploy D1 不正常。固定 URL 在本對話 Web 與 container 亦無法解析，但這可能是工具環境網路限制，不是使用者或 Cloudflare 故障證據。分支 `fix/g0-powershell-network-diagnostics-20261102` 只針對 PowerShell 加入 enum-only DNS/Proxy/TCP/TLS/Timeout/unknown 診斷以及固定主機本機 DNS 結果（禁止洩漏例外原文或 Proxy 資料），離線 Synthetic 自測；需 HEAD Hosted CI、Codex Review、Clean Gate 才可依授權 Auto-Merge。Main 後操作員再跑同一 BAT，或人工 GitHub Action 比對不同執行環境。禁止從診斷推導登入、Production Owner 或 SQL Write 授權；不重做雙實體磁碟加密備份。

> **2026-11-02 Latest Windows operator blocker — PR #97 公網唯讀 G0 腳本無 Node.js**：使用者在 `D:\shared\AIProjects\restaurant-business-poc` `git pull --ff-only origin main` already up to date，執行 `run-cloudflare-public-readonly.bat` 出現 `ERROR: Node.js 22.13 or later is required.`，**根本未觸發 HTTP**，不可認定 Cloudflare 網站失敗。PR #97 main `cce963cf6e3775dd74a12f0d77363a07d95931a8`、Main Verify #41400122759 5/5。分支 `fix/public-worker-smoke-windows-no-node-20261102`：BAT 優先 Node >=22.13，否則自動 Windows PowerShell5.1 的 GET/HEAD-only、固定 hostname/8s/8KiB/No Cookies/No Token/No Redirect、Fail Closed public Demo/Health/503 驗證；Windows CI 使用 `-SelfTest` 直接執行 PS5，維持閉合 SHA256 manifest、官方 Codex review/AutoMerge v2。PS fallback 是為了避免操作員額外安裝 Node；**尚未證明公網 HTTP 成功**。不要重做雙實體硬碟加密備份；Production Owner0/Auth Disabled，沒有 Production D1 寫入/Restore。

> **2026-11-02 最新 Current Focus — PR #96 Merge 後實際 Worker 公開 HTTP 唯讀驗收**：main `22d69c0d72c20c873efd74cb73cfbaf420590065`，Hosted Verify #41388708843 5/5 PASS，外部 Workers Builds 成功（Build `5755c1a8-c70b-4f42-a65d-66ea810237fb`），先前 #42 的 Cloudflare `assets-upload-session 10013` 在最新 build 未重現。依 Cloudflare 官方 docs Build success 還需實際 Worker HTTP 及 Active Version 核對才能宣告部署驗收。此環境 HTTP 工具無法解析文件所列 workers.dev 網域，不能冒稱已獲現場回應。分支 `feat/public-worker-runtime-readonly-smoke-20261102` 新增固定網址 GET/HEAD-only、公網 Demo Health / 503 Fail-closed 檢查、Windows bat、GitHub main-only 手動 Workflow 與合成 Fail Closed 測試，**完全無 Token／無 POST／無 Cloudflare 管理 API／無 D1 寫入**；預期 `PUBLIC_WORKER_READONLY_HTTP_PASS` 並明確 `active_worker_version_verified=false`、`access_policy_verified=false`。需最新 HEAD Hosted CI/Codex/CLEAN 後才條件式 Merge，真實 HTTP 演練由操作員另執行。不需重做 C/D 兩顆實體磁碟加密備份；Owner=0、Production Auth disabled、真正 Offsite/Remote Restore 未放行。

> **2026-11-02 最新 Current Focus — 備份 C/D 獨立磁碟雙本 Pass；推進 Staging 標準命令 API**：PR #95 已 Squash Merge main `f6af8bd9814ee5237b235ff00259d26975a47022`，postmerge Verify #41337341666 5/5 PASS。操作者回報 Production D1 Export + Local Offline Verify + Copy Offline Verify **全 PASS**，備份分別位於 C/D 兩顆不同**實體硬碟**，本機 SQLite Replay 成功且 SHA256 一致；**沒有證實異地存放、異機遠端 Cloudflare Restore 或 recovery signoff**，已紀錄 Issue #34。正式 Owner=0、Auth disabled。新分支 `feat/staging-standards-command-task-status-20261102`：標準 `POST /api/command` 增加**單一** `task.status` Staging-only 入口，額外 `CLOUD_ACCESS_COMMAND_GATE=staging-task-status-only` 與既有 Access/JWT/D1/BATCH/Origin/Role/Store 授權並行、全重用已審查的 Access Task Write；不更新部署 Gate、Prod 或 Cloudflare，須 Hosted HEAD CI/正式 Codex Review／條件式 Auto-Merge。Cloudflare Workers Build PASS != 實際 Production Deploy；Issue #42 既有 10013 也未經最新 Deploy 證據結案。**先完成 Staging Live Access/CPU/Operator UAT，再考慮正式 Owner/登入，不擅自設定 Export/Restore 或其他 Production Write。**

> **2026-11-02 最新 Current Focus — Production 加密備份實機雙 PASS，轉入離線第二份副本驗證**：原 PR #94 已 Squash Merge main `fd094dda22fb424cf5a8e94b4851f5e613fd29b0` 且 Main Verify #41334745226 completed/success 5/5。操作者 Windows 選1已得到 `PROD_D1_ENCRYPTED_LOCAL_EXPORT_PASS`（真實 Production SQL Export + AES-256-GCM + SQLite Replay）；重新選2 `PROD_D1_ENCRYPTED_LOCAL_VERIFY_PASS`，兩次密文 SHA-256 **完全一致**，v3/Migration2/Owner0，No Production SQL Write。證據 Issue #34；沒有真實 Offsite Storage 物理位置或 Cloudflare Restore 驗證。新開發 `feat/production-d1-offsite-copy-verify-20261102`：Windows BAT 加選3，完全離線核對操作者**自行複製**的 `.sql.aes` 副本與原檔不是同一檔、SHA256 全等、雙方均能解密並 SQLite 重播；**不寫入檔案、沒有 Cloudflare API、不可宣稱已真正異地備份**（offsite_encrypted_backup_verified 永為 false，需人工實地/異機驗證）。需最新 HEAD CI/Codex/Auto-Merge Gate；即使合併後也須操作員 Windows 真機實測。Owner 建立、Native Login、Production SQL Write、Restore、DB Delete/新增仍未授權。

> **2026-11-02 最新 Current Focus：Windows 真實 Export API 第二次失敗 STATUS_INVALID**。PR #93 已合併、main `20172a1539754703b4ac00db8fe923f2ab7def4b` 且 main Verify #41333738182 5/5 PASS。操作者在 Windows 新版 `run-production-d1-backup.bat` 選 1 回報 `phase=EXPORT_API detail=STATUS_INVALID`，**仍沒有有效加密備份**，也沒有 Owner／Login／SQL 寫入授權。比對 Cloudflare 官方 D1 Export API 與 Wrangler `pollExport` 實作：僅 `complete`、`error` 為終止，其餘 Progress Status 即使不在固定枚舉中，仍依原始 Bookmark 輪詢。現有工具在 nonterminal Status 只接受 `in_progress`/`pending`，可導致誤判；新分支 `fix/d1-export-poll-unknown-status-20261102` 改為**有界可列印 Status + 不變 Bookmark + 16 次上限**，保留 fail-closed、正式 DB 身分、Owner Readonly、Export 非 SQL 寫入、密文備份保護、Signed URL 網域限制與安全錯誤枚舉。實際 Cloudflare 字面 Status **未知**，沒有呼叫操作者 Token API、沒有實機成功證據；新 HEAD 需 CI/Codex、條件式 Merge。不得建 Owner、啟用登入、Cloudflare Restore 或盲目重試 Export。

> **2026-11-02 最新 Current Focus — Windows Production D1 Export 返回 EXPORT_API（未備份成功）**：PR #92 已 Squash Merge `0efafcc9640b8040b55fb461fdc28f8349be598e`，main Verify #41332334636 5/5 PASS。操作者在 Windows 執行 `run-production-d1-backup.bat` 選項1，授權確認及隱藏 Token/密碼後回報 `E_PRODUCTION_D1_BACKUP phase=EXPORT_API`，無 `PROD_D1_ENCRYPTED_LOCAL_EXPORT_PASS`、無有效備份證據。Cloudflare 官方 Export API 允許部分 response 欄位缺省，Bookmark 是不透明字串；程式原先把 optional type 視為必填，並以 8-8-8-32 固定 Regex 排拒 Bookmark，且錯誤全部歸為 EXPORT_API。新分支 `fix/prod-d1-export-safe-diagnostics-20261102` 放寬為**有界不含控制字元** Bookmark、接受 optional type 並安全細分錯誤，不輸出 response/URL/bookmark/secret，新增合成測試及 Pin SHA。**根因未經真實雲端回應確認，修復仍需最新 CI/Codex/Merge 及操作者實機複驗**。禁止自動反覆 Export（可能阻塞 Production 查詢）；Owner=0 的上次唯讀值，正式登入 disabled，禁用 Owner2/Restore/DB Delete/新建 DB。

> **2026-11-02 最新 Current Focus — Cloudflare 正式主線 / Vercel Demo 分離**：主線 `67906b017bb3c02713d6d1d3c718d7ee7d404c66`（PR #91 merged），Production D1 Schema v3/Migrations 2/Owner0 的使用者 Windows 選項3實機 PASS 已記錄 Issue #34；Owner 未建立、登入 disabled。Vercel 專案 `restaurant-business-poc` 已透過 Connector 將 `previewDeploymentsDisabled=true` 設定更新成功；正式網站主線 Cloudflare Workers + D1，Vercel 僅 Demo，保留 main 展示。PR #92（Cloudflare Production D1 受控 SQL Export 加密本機備份）已經第一輪 P2 *Owner 錯誤碼、完整 Schema/Index* 修正，修正後 HEAD `8f09404d...` Hosted CI 5/5 PASS、Codex Review Completed 0 Findings，但因舊 Vercel 配額狀態 unstable 而暫未 Merge。這一輪只更新平台分工和文件，**新 HEAD 須重新 CI/Codex 不能沿用舊結論**；未實際 Cloudflare Export、D1 寫入、Worker 部署或開通登入。避免恢復無必要的 Vercel PR Preview／不要跳過 GitHub 必要保護。

> **2026-11-02 最新 Current Focus — Production D1 加密本機備份**：GitHub main `67906b017bb3c02713d6d1d3c718d7ee7d404c66`（PR #91 已 Merge，postmerge Verify #41322438755 completed/success 5/5）。使用者異機 Windows 選項3 已確實回報 `PRODUCTION_OWNER_AND_TIME_TRAVEL_READONLY_PASS`（schema3/migrations2/Owner0/Bookmark=true，no writes），並已紀錄 Issue #34；restore/offsite/signoff 仍 false。新分支開發 `run-production-d1-backup.bat` + `tools/cloudflare-prod-d1-encrypted-backup.mjs`：僅在受控確認後調用 D1 官方 Export（**可能阻塞線上查詢**）、最高32MiB，SQL記憶體 SQLite 驗證、AES-GCM 加密家目錄封存、離線密碼驗證。**未持有雲端 Token、未執行真實 Cloudflare Export、未驗證第二份異地檔案、未取得 Production Owner 寫入授權**。修正選項3 Token 為 Read OR Write 並避免重複 Owner 查詢。Hosted CI / Codex Review / Merge 及使用者實機需分層確認，不能虛構已成功；Owner/Login/Restore/Delete 仍禁止。

> **2026-11-01 最新 Current Focus — Production Owner + Time Travel 唯讀預檢準備**：使用者在異機 Windows 已得到 `PRODUCTION_OWNER_READY_TO_ENROLL_READONLY`，Schema v3、Migration2、Owner0，no writes；Scratch REST Batch UNIQUE 回滾也已有操作者實機 PASS。G5 Production Time Travel [#40872307187](https://github.com/hun186/restaurant-business-poc/actions/runs/40872307187) 10/29 ReadOnly GET Bookmark PASS，並非現在的離站備份／真實 Restore 驗收。主線 `100325bb631ab5022e1a7e36ffb1487ff9c12312`，合併後 Verify #41317638816 已 SUCCESS。新分支新增 Owner BAT/Shell 的**選項3**，整合本機 Owner readiness + Production Time Travel Metadata/Bookmark 唯讀，安全標示 offsite_backup_verified=false、restore_verified=false、signoff=false。此新功能尚未操作者實機驗收，不得宣稱完成；Owner 寫入路徑不變且未授權，Native Login 仍 disabled；不得選2、自動 Restore、刪庫或重做 first-init。

> **2026-11-01 最新 Current Focus — Scratch REST Batch Live PASS，Production Owner Gate 尚未放行**：main `1fddd26147c57e07e33565c054f2f472c0ccac6f`（PR #89 Squash Merge），post-merge [Verify #41299316181](https://github.com/hun186/restaurant-business-poc/actions/runs/41299316181) completed/success 5/5；PR #88/89 已合併。操作者於另一台 Windows 上先回報 `SCRATCH_D1_EMPTY_VERIFIED`，再回報 `DISPOSABLE_D1_REST_BATCH_ROLLBACK_PASS`（control_rows=2, rollback_extra_rows=0, production_write_performed=false）。此為使用者回報之真實 Scratch D1 E2E，非代理人或 Hosted CI 獨立執行；僅證明指定 UNIQUE 回滾場景。Owner=0 是**先前** Production 唯讀值，須在任何授權寫入前重新核對；Schema v3/0001/0002 已完成，勿重跑 first-init。下一個增量是保存驗收、D1 名額安全回收規範及 Owner 前置 Gate；正式 Owner 建立、登入、遠端 Restore／任何刪庫尚未授權。Scratch 含控制表不可重跑寫入；Free D1 已用 4/10（使用者帳戶截圖），目標維持 Prod+Staging 2 個長期庫，其他須獨立確認後才人工回收。

> **2026-11-01 Current Focus — D1 REST Batch 隔離驗收**：主線 `b0a80cda2dcb9a8b881158cd60c2a6a3bf4eff66`、PR #87 merged/main Verify #41285946836 5/5 PASS；使用者 Windows `--check` 已實際 PASS，Owner=0、v3/migrations2。PR #88（安全診斷）已合併、CI/Review 5/5/0 Findings，但 AGENTS.md 需要明確 Merge 授權。本分支 `feat/disposable-d1-rest-batch-rollback-lab-20261101` 新增本機 Scratch-only REST Batch 故障驗收（成功兩筆 Batch、故意第二筆 UNIQUE 衝突、事後驗證第一筆回滾）。只允許新建、指定前綴、空白 D1；固定排除 Prod/Staging/Recovery UUID；不自動建 D1、不放 Github Token、不對正式 D1 寫入。尚未有真實 Cloudflare Scratch E2E，必須 CI/Codex + 使用者 Merge 並實機執行，才可報實機 PASS。Production Owner 仍未建立、Login disabled。

> **2026-11-01 Current Focus P0 Windows Readonly Owner Operator Bug**：使用者在 Windows `run-production-owner-operator.bat` 選 1，隱藏輸入 Token 後只得到原版 `E_PRODUCTION_OWNER_OPERATOR`，無法判定是 Token、HTTP 403、網路、D1 Query 格式或資料庫檢查。現 GitHub main `b0a80cda2dcb9a8b881158cd60c2a6a3bf4eff66`（PR #87 merged），但正式 Owner 尚未建立、login disabled。新分支 `fix/prod-owner-check-safe-diagnostics-20261101` 將只讀診斷依 API/SQL 階段輸出白名單 reason，不暴露原始 Token、SQL、Response。`--check` 允許 D1 Read Token；原始失敗原因尚未從使用者端安全錯誤碼實證，不能猜。PR/CI/Codex 未完成時勿宣稱修好；**不要再跑 first-init 或選 2**。主線遠端 Owner readiness 先前兩次 PASS #41265972020/#41265998671。

> **2026-11-01 Current Focus Owner Provisioning**：main `2a6df88a93911f05625e817bd9fee69b981f2565`，PR #86 Squash Merged，合併後 Verify #41270968870 已 completed/success 5/5。Production D1 v3／2 migrations、Owner=0 遠端兩次 readonly #41265972020/#41265998671 PASS。後續新分支 `feat/prod-owner-operator-local-one-shot-20261101` 正在開發本機互動式一次性 Owner 工具（只讀 check／乾淨 main + 明確確認 + 隱藏 Token 密碼 + 單次 REST D1 Batch + 嚴格 Postflight + 不重試）、Windows bat／Linux sh、合成 HTTP 失敗注入測試；**沒有執行真實 Cloudflare D1 寫入，也沒有正式 Owner**。REST Batch 的遠端 rollback 仍須隔離庫驗證，失敗不能直接重跑或重建庫；公開 Native Login 保持 disabled。先前被阻擋的 Production 寫入 GH Workflow 不再嘗試建立。

> **2026-11-01 Current Focus P0**：主線 `3e03bae94c01d46ea57390f5e4e6b532bc0d64cb`（PR #85 merged, postmerge CI #41265293849 5/5 PASS）；真正 Production D1 Owner readonly #41265972020/#41265998671 雙 PASS，schema v3、Migration=2、Owner=0，**不要重跑 first-init 或 readonly**。新分支 `fix/prod-owner-audit-cross-connection-20261101` 修正 `tools/cloudflare-production-owner.mjs` 使用 connection-local `changes()` 的潛在遠端分段執行風險，改精確新 Owner 身分驗證、跨 SQLite 連線和中斷回歸；僅程式與文件，未執行 Production 寫入，正式 Owner 和 Login 均未啟用。Cloudflare D1 SQL file atomicity 未實站驗收，需由受控操作者完成一次性 Owner 建立及 Postflight；先前建立具 Production Write Token 的 GH Actions Workflow 遭安全檢查阻擋，不得繞過。

> **2026-11-01 最新 Current Focus**：main `31e29b678b781dfc0f4b59eb92d5d111f1cd6c40`，PR #84 已 Squash Merge，main Verify #41217213971 5/5 PASS。Production D1 已透過 #41215336274 執行 0001/0002、v3 Schema Postflight PASS；**不要重跑 first-init**。正式 Owner 尚未建立，Native Login disabled。新分支 `feat/prod-owner-readiness-readonly-20261101` 只新增 Protected GitHub Read Token 的 Production Owner／稽核／完整性唯讀檢查＋合成測試和 Runbook，尚未 Remote Run，CI／Codex／PR／Merge 仍待最新 Head 實證；不包含正式 Owner 密碼或寫入。GitHub Connector 無權修改 Environment Secrets，前次 Production Owner Write Workflow 建立遭安全檢查阻擋，不繞過。

> **2026-10-31 Current Focus 最新實證**：Production D1 [Run #41215336274](https://github.com/hun186/restaurant-business-poc/actions/runs/41215336274) completed/success，真正遠端執行 0001/0002，`PROD_D1_SCHEMA_ONLY_POSTFLIGHT_PASS`（schema v3、migrations=2、Owner=false、Auth disabled）。不要再執行 first-init 或清空。PR #84 Head 開發分支 `feat/production-owner-bootstrap-100k-20261031`：正式 100k Owner 輔助工具＋稽核紀錄＋合成測試；初次 Codex Review P1 漏記 Owner 高權限授予 Audit，已按 Review 修正，CI 與複審尚待最新 SHA 實證，**不自動 Merge**。Production Owner 寫入 Workflow 先前遭安全檢查阻擋，未建立、不得繞過。舊的以下『Schema 未初始化』為歷史狀態。Token 輪替後必須另外確認各 Environment Secrets 是否共用舊 Token 值；不可讀取／輸出 Secret。

> **2026-10-31 新進度 P0 #34**：主線 `26028441205b6d365b09fa0c7d11806eb237bd7e`（PR #83 Merge，postmerge Verify #41210737227 5/5 PASS）。Production D1 schema 尚未初始化（#41207484827 唯讀空庫 PASS）；需要操作員在受控 Environment 手動 `first-init`、取得 `PROD_D1_SCHEMA_ONLY_POSTFLIGHT_PASS`。新開發分支 `feat/production-owner-bootstrap-100k-20261031` 僅新增 Production 100k Owner 一次性輔助工具／合成測試／交接文件，未執行任何遠端變更，建立 Cloudflare Production Owner 寫入 Actions Workflow 遭連線端安全檢查阻擋，不可繞過或宣稱已完成。新 PR/CI/Review 未完成；正式 Owner 未建立、Native Login disabled，程式/營運 UI 亦未就緒。

> **2026-10-31 Current Focus / P0 #34**：main `9a4969d6ee2adaec78f841ef75e954584bffe44b`、PR #82 merged + postmerge Verify #41206545588 PASS，Cloudflare Worker production Build success，但登入開關仍 disabled。真正 Production D1 唯讀 [Run #41207484827](https://github.com/hun186/restaurant-business-poc/actions/runs/41207484827) 完成/success，`PROD_D1_PRISTINE_READONLY_PASS`、no writes；#41046807367/#40914927490 disposable workflow 只有 inspect PASS，drill skipped，未完成 Restore 演練。**新開發分支** `feat/g5-pristine-first-init-manual-gated-20261031` 在既有 G5 workflow 新增一次性 `first-init`（不偽稱 Recovery 已演練），仍需 main/40SHA/獨立 signed vars/readonly + repeat pristine+bookmark+0001/0002 固定 SQL+postflight，無任何自動 Production 寫入。CI/正式 Codex Review/PR Merge 仍待最新 HEAD 驗證；不得手動填假 Restore 值，不得執行未核准 Production apply。正式 DB Schema、Owner、真實登入/營運 UAT 未完成。操作文件 `docs/Cloudflare-G5-Production-D1-First-Init-Safety-Gates.md`。

## Current Focus

> 2026-10-31 P0 #34 **LIVE STAGING MILESTONE**｜已直接核對 GitHub Main `0eab4ddf8968f7565342b7d08cdc6c3952c519bb`，PR #79 已 Squash Merge、合併後 Verify #41196915018 completed/success 5/5；真正 Cloudflare **remote** Staging 0003 Schema-only Workflow #41198456616 completed/success：preflight PASS、Wrangler 遠端 UUID `2c355bed-d9c3-449c-aa9b-1018f3bc1177` 上 `0003_access_identity_links.sql ✅`、Postflight `STAGING_0003_SCHEMA_ONLY_APPLIED_AND_VERIFIED`。**0003 已套用並通過比對，不要重跑。** 當前獨立增量 `docs/staging-access-live-0003-handoff-20261031` 僅納入操作員 Runbook、README 入口與事實交接（CI／正式 Codex Review／Merge Pending；未執行遠端 Access 設定）。下一個真實阻擋：操作員在 Cloudflare 確認 Previews-only Access Policy 覆蓋／AUD／Issuer／測試 Owner JWT `sub`，另行核准手動 `d1-staging-access-enroll-write` 身分對應。受控身分綁定、Preview Identity Gate、真實 GET E2E、Staging task status 實站寫入、Production 均**未執行／未驗收**。詳見 `docs/Staging-Access-0003-live-operator-runbook.md`；以下為歷史階段。


> 2026-10-31 P0 #34 NEXT｜Hosted main `2db12d459471e99f72ec8b412a6931d6683f6bd8`（PR #78 Squash Merged；#41190237606 5/5 PASS）。真正遠端 Staging 0003 GET-only Run #41195806621 成功，固定結果 `STAGING_0003_READONLY_READY`：0003 **尚未套用**，身分註冊/Access Policy/Production 皆未啟用。本次 `fix/staging-owner-enroll-toctou-20261031` 只修補已 Merge 的 dormant Staging Owner enrollment 預檢至 SQL 寫入間競態：三階段 SQL 再驗 22 個 table counts，增加虛構 DB 競態回歸，閉鎖 Manifest；最新 Hosted CI/Codex/PR 合併未驗證。沒有執行 Cloudflare D1 Migration、Enrol、Access Policy 或任何遠端寫入。


> 2026-10-31 P0 #34｜main `2b77d673cd633739b1afcad81578ac8487e91214` PR #77 merged，postmerge Verify #41188801114 completed/success 5/5。此分支 `feat/staging-access-owner-enroll-20261031` 為最後真正 Staging 登入依賴之一：protected 手動 Workflow 在另行授權與配置 Staging-only 最小權限 Token 後，嚴格核對單一既有合成 Owner、0003 DDL + Ledger、0 Session/Link/Audit/營運紀錄；再使用私下設定且格式驗證的 Access issuer/aud/subject，先建立 inactive link、寫入不含 JWT/subject 的稽核，最後核對稽核與仍 active Owner 才啟用；任何中斷不盲目重試、不清庫，私密 postflight 檢查。無自動 Production 路由，不修改 main Worker/Gate/Access Policy/0003 Migration。**本分支只有程式與合成測試，Hosted CI/正式 Codex Review 未驗證/未 Merge；未執行遠端 0003 apply、身份綁定或啟用任何 Gate，Production disabled**。


> 2026-10-31 P0 #34｜main `69b6bec81fd980df564a0050527ee482916adb03` PR #76 Merge，postmerge Verify #41186913315 completed/success 5/5；新分支 `feat/staging-access-task-ui-20261031` 連接獨立 Staging GET 頁面與已驗簽的 Access task.status D1 交易，只開 tasks 人工狀態選擇＋確認＋同源 POST，前端不可修改角色/門市、未知結果不自動重送、重新查詢 D1，其他資料維持唯讀。合成 Client contract/security tests/closed SHA256/文件需最新 Head CI+Codex 正式驗證，尚未 Merge；Cloudflare Access Policy、trusted issuer/audience、0003 遠端 migration、approved subject link 和 write Gate 未啟用，Production disabled，未執行真正遠端 D1 寫入。


> 2026-10-31 P0 #34｜已核對 main `c44a29fc814efb27b3c68fd58025b6b6009e0f01`（PR #75 Merge、main Verify #41186205299 completed/success 5/5）、無 Open PR。新 branch `feat/staging-access-task-status-20261031` 將先前僅限內部 Session 的工作狀態 D1 寫入概念，擴充為**預設關閉**的 signed Access JWT + D1 link、live role/store + transaction audit 的單動作 Staging `POST /api/access/task-status`。要求獨立、未配置的 `CLOUD_ACCESS_TASK_WRITE_GATE=staging-task-status-only`，同源 HTTPS/Fetch-Metadata/意圖標頭，沒有 Production 寫入。合成多角色/跨店/失效 JWT/禁用身份/事前撤權/批次原子性驗證，SHA256 封閉清單+CI/Codex 待最新 HEAD 檢查。本 PR 尚未 Merge；遠端 0003 Migration、真正 Access Policy/Enrollment、Gate 啟用、D1 live mutation 沒執行，Production `disabled`。


> 2026-10-31 P0 #34｜main `56f4cbe89e8688732a635d51a55365d352bba279`（PR #74 Squash Merge、主線 Verify #41185073412 completed/success 5/5），無 open PR。新 branch `feat/staging-access-preview-ui-20261031` 增加與 Demo 完全獨立的 `/staging-access-preview.html`，使用已合併、但預設關閉的 `/api/access/me|data|overview` 顯示 D1 身分/門市業務/首頁統計；純同源 GET、Browser-managed Access Cookie、CSP、無帳密/Token 操作或 storage，API 合約/撤權後清除/舊請求競態防護合成測試。Closed SHA256 inventory、Hosted CI/正式 Codex Review 此 PR 仍待驗證，尚未 Merge。沒有設定真正的 Cloudflare Access Policy、Preview Gate/可信 issuer/audience、0003 遠端 migration、身分綁定或 Production Login；實站 E2E 仍需操作員另行授權。


> 2026-10-31 P0 #34｜main e23c633a3f8a7553203a50198a08f8b5203bd08d（PR #73 Merge、postmerge Verify #41184285149 completed/success 5/5），新分支 feat/staging-access-business-readonly-20261031 建立預設關閉的 Access JWT→D1 binding Staging GET /api/access/data 和 /api/access/overview，重用既有門市範圍 SQL，禁止 HR、稽核、使用者管理與所有變更。合成 RSA/JWKS + SQLite 多門市/角色/撤權/非法請求測試，含 SHA256 封閉清單。本分支 latest HEAD CI/Codex Review Pending，尚未 Merge、無遠端 D1 0003 Apply、無 Access policy 或身份 enrollment；Production disabled。


> 2026-10-31 P0 #34｜已核對 main `1789c572308d03d0659c59e122918e85950c96cf`，PR #72 已 Merge、Postmerge Verify #41181809999 completed/success 5/5，無 Open PR。分支 `feat/staging-signed-access-identity-get-20261031` 接續真正 Staging Readonly Access 資料串接：新增預設關閉、只允許 Preview 的 `GET /api/access/me`，內部串接已驗簽 JWT → D1 明確啟用 subject-user-role-store 讀取；沒有有效 Gate/issuer/aud/phase/Access JWT/啟用綁定時拒絕。合成 RSA/JWKS+SQLite 測試與 SHA256 檔案封閉清單更新。**最新 PR Head Hosted CI/Codex 待驗證，未 Merge、未設定 Preview Gate/真正 Access Policy、未建立身分連結/Session、未遠端執行 0003，Production disabled**。下個實際依賴是管理者核准 Staging Migration、Access Preview 政策與人工身分綁定，才可執行真實 E2E。


> 2026-10-31 P0 #34 最新 main `cd1f5921f9c909f28d3abc75c7679c8708d9cfd4`（PR #71 已 Merge；合併後 Verify #41181314359 最新查詢仍 in_progress）。新 branch `feat/staging-access-0003-manual-apply-gate-20261031` 新增 **DORMANT** 人工限定 Staging 0003 schema-only migration workflow；獨立 `d1-staging-0003-write` Environment + 手動 typed-confirm + full main SHA + 明確 Environment Variable 三重門檻、原 staging 共用 concurrency lock。純離線 pre/postflight 只接受單一 Staging Owner/無業務資料/完整 0001+0002 原 Schema / 0003 新表初始空白；任何不符拒絕，且禁止 Production D1/公開 Login/身份註冊。需要另行配置受保護環境與最小權限憑證並由管理者手動觸發才能實際執行。**尚未遠端 apply、未配置 Environment、最新 PR Hosted CI/Codex Review Pending，未 Merge**。不得把本次程式碼合併視為 0003 已套用或 Production Ready。

> 2026-10-31 P0 #34｜PR #70 已經正式 Codex 複審（最新 HEAD `5b306526c4b52aefb12b55a49bbc587cc688003c` Completed/0 new Findings、原 P2 resolved）、Hosted Verify #41180712116 5/5 PASS 後 Squash Merge `0524137cf265ba14da2feae66d3e0e1798bcc5ba`。本增量分支 `feat/staging-0003-transition-evidence-20261031` 僅新增 **離線 before/after 證據比對工具**：重用 0003 READONLY READY/ALREADY_APPLIED、確認原 Owner/contract/0002 indexes 完全相同、七個業務 table COUNT 未變、0003 新表筆數為 0；附合成 SQLite / 異常快照拒絕測試及閉鎖 SHA256。未接任何遠端 apply workflow、未對 Cloudflare 發出操作、未開通帳號/Access/Production。**本 PR 仍需最新 HEAD Hosted CI 與正式 Codex Review，未完成不可 Merge**。


> 2026-10-31 P0 #34｜PR #69 已在正式 Codex Review Completed/0 Findings、HEAD Verify #41170187590 5/5 SUCCESS 後 Squash Merge `95bf23800726da5bb25d52e6a88ac5aa6ca3e438`；其合併後 main Verify #41170341387 最近檢查仍 IN_PROGRESS，需下次核對。現分支 `feat/staging-0003-readonly-gate-20261031` 新增 main-only、人工觸發、與原 Migration 共享鎖的 Staging 0003 **GET/SELECT/PRAGMA 唯讀** GitHub Actions 工作流程、Staging target/ledger/contract/Owner/DDL/FK/integrity fail-closed validator、離線 SQLite regressions、閉鎖 SHA256。尚未建立/觸發遠端 Workflow、未套用 0003、未動任何正式 D1/Access/帳號，最新 PR HEAD Hosted CI/Codex Review **Pending**。下一步才另開經審查、有人為授權的 Staging-only apply/recovery/recheck；Production disabled。


> 2026-10-31 P0 #34 新增量（PR #68 已 Squash Merge main `aa0f13c189eab863ab1f5e921c212401a904ca39`，Postmerge Verify #41169668388 Completed/SUCCESS 5/5）：分支 `feat/staging-0003-isolated-migration-config-20261031` 僅建立 staging UUID 鎖定的獨立 `wrangler.staging-access-0003.jsonc` 與單檔 `cloudflare/migrations-access-0003/0003_access_identity_links.sql`，保持既有 0001/0002 目錄與手動工作流程不變；新增 offline v3/0002 SQLite 合成回歸及閉鎖 SHA256 allowlist。**最新 PR Head Hosted CI/Codex Review 待驗證，未 Merge，未執行任何遠端 D1 Migration 或 Access 身分啟用**。下一階段才是獨立 main-only Staging 0003 preflight/apply/postflight 審核流程；遠端 apply 額外需要 Cloudflare 權限與備份/可回復證據。

> 2026-10-31 P0 #34｜PR #67 已 Squash Merge `14a184af02d55b2249ce9adb233b843c5984aeac`，Postmerge Verify #41169303453 completed/success 5/5；正式 signed Access→D1 使用者唯讀映射程式已 Merge，**現有 Staging D1 沒有 access_identity_links table，故仍不能使用登入**。本次新增 `cloudflare/migration-proposals/0003_access_identity_links.sql`，只是**隔離版加法 Schema 提案**，active 預設 0、issuer/audience/subject/DB User 唯一約束、FK、合成 SQLite 規則測試（本地使用合成 v3 stand-in 6/6 PASS）。為避免破壞現有 `verifyLocal0002` 封閉 Migration inventory，沒有修改 `cloudflare/migrations/` 或實際 Migration workflows，未連 Cloudflare、未修改 Staging/Prod DB。最新 PR HEAD Hosted CI／正式 Codex Review Pending；未完成時不得宣稱合併或部署。後續須獨立 staging-only migration 安全流程 + 人工受控身份註冊/核准。

> 2026-10-31 P0 #34 CONTINUATION｜PR #66 已 Squash Merge main `3a66e99ab9c4b7287cfe86d7e07237a841cc1186`; postmerge Verify #41165785965 completed/success 5/5，且現時無 Open PR。新分支 `feat/staging-access-d1-principal-readonly-20261031` 建立獨立內部 Access signed subject→D1 角色/門市讀取映射，嚴格 issuer+audience+subject 明確連結，active 使用者與門市、合成 SQLite 測試、缺少 link table 保守拒絕；**尚無正式 D1 link table/migration，未建立 Owner、無公開 Worker route/Session/登入或資料庫寫入**。本地 D1 映射合成測試 6/6 PASS（以相容身份驗證替身驗證映射），正式完整模組需 GitHub Hosted CI/正式 Codex Review。下一個 PR 需先設計審核過的 Migration 與身份註冊授權；不得視為 Staging Login 已完成。

> 2026-10-31 P0 #34｜PR #66 初輪 Hosted Verify #41165314213 5/5 PASS；正式 Codex Review 對原 HEAD `439e68b8c755b51b6b491605275003d7dd92bd0c` 提出有效 P2：Header 合法但 Payload/Signature 破損仍造成 JWKS Fetch。已修正 `keyHint` 在網路前驗證完整三段 canonical Base64url、signature 256–512 bytes 和 payload JSON 物件**僅結構、不信任 claims**；增加 empty/bad/short/malformed payload 網路零請求回歸，本地 4/4 PASS，Git blobs 和 SHA256 清單同步更新。**修正後新 HEAD Hosted CI／正式 Codex Review Pending，尚未 Merge**；無公開 Worker 路由／登入／D1 write／Production 變更。

> 2026-10-31 P0 #34｜PR #65 已正式 Squash Merge `da82791424199c0162e61824e6e9dc17e2ba8590`，最新 HEAD `493d8f24188b997404ad4627101927192eb63cd6` Verify #41165009136 5/5 PASS，Codex re-review Completed/0 new Findings/2 Threads Resolved。此分支第三增量只新增**未接 Worker 公開路由**的 `cloudflare/access-identity-internal.mjs`：從未驗簽 header 中的 kid 只取公鑰索引，從固定 team JWKS Loader 讀取公鑰，再使用原有 WebCrypto RS256 完整驗簽、aud/iss/time 檢查後才回傳 subject；無 Header/驗證失敗皆 null。合成 RSA E2E local 4/4 PASS，最新 Head Hosted CI／正式 Codex Review Pending。沒有登入、D1 身分授權、Session、正式 Access 設定或 Production 變更；Production disabled。

> 2026-10-31 P0 #34｜PR #65 初次 Hosted Verify #41164764670 **5/5 PASS**，正式 Codex Review 對原 HEAD `bc8873cdcc38174d54ec916523aafd33553ea13e` 指出 2 個有效 P2：（1）無有效 cache 時 fetch 失敗未節流；（2）未命中 kid 刷新會阻塞可用的快取 kid。已修改 JWKS Loader 先回傳仍有效、相符的 cache，再加入 pending；所有刷新失敗均遵守 30 秒節流；新增合成回歸 Local **8/8 PASS**、exact Git Blob 核對並更新 SHA256 Manifest。**新 HEAD Hosted CI／Codex 複審待驗證，PR 未合併**；無公開路由、登入或 Cloudflare 遠端寫入，Production disabled。

> 2026-10-31 P0 #34｜PR #64 已正式 Squash Merge `db2e208e0af6680b6f0fd4d833ccc3f0185a862a`，Postmerge Verify #41164519699 completed/success 5/5。此分支下一階段只新增**內部、未連接 Worker 路由** Cloudflare Access JWKS 信任來源 HTTPS 公鑰載入器，固定 team issuer/certs、禁止 redirect/credentials、不信任遠端 URL、64KiB/timeout/RS256 檢查、限期快取及 kid 輪換，合成 RSA 測試與 exact SHA256 封閉清單。Local 6/6 初測 PASS；最新 HEAD Hosted CI／Codex Review 尚未完成，不能報為通過。無正式 Access Policy/JWKS 遠端實證、沒有登入或 D1 寫入，Production disabled。

> 2026-10-31 P0 #34｜PR #63 Squash Merge main `5663f604ec1a98dee99097d4c7bb47b2287aad22`，合併後 Verify #41107287991 success 5/5，真實 HTTP GET-only Staging Preview #41162137307 `STAGING_HTTP_GET_ONLY_ANONYMOUS_PASS`、D1 `schema_only`。下一增量新增**未接公開路由**的 Cloudflare Access JWT WebCrypto RS256 驗證器、實際 RSA 合成簽章正負測試、關閉的 SHA-256 Allowlist；由於目前 Worker 使用 Static Assets，Cloudflare 的 `ctx.access` 不會傳給 Worker，未來必須驗證已簽章的 `Cf-Access-Jwt-Assertion` 並從可信 team 取得 JWKS。**尚未開通真正登入、未驗證 Access policy / JWKS 可信載入 / Hosted PBKDF2 CPU，Production disabled、沒有 D1 遠端寫入。** 此增量需最新 HEAD Hosted CI 與 Codex 正式 Review；Merge 另需使用者同意。

> 2026-10-31 P0 #34 | PR #62 已授權 Squash Merge main `1927555bd7e82b02d269069d2d0153a4849aa87d`，postmerge Verify #41097660277 completed/success 5/5。後續增量只新增 main-only 人工 Staging Preview GET-only 匿名 HTTP smoke（固定 Cloudflare Workers Preview hostname、禁止 redirect/credentials、預期 401/400/503，health D1 schema_only）、合成負面測試與 SHA256 關閉清單；尚未執行新的真實遠端 HTTP 驗收、沒有實際登入/資料寫入，也不代表 Cloudflare Access 驗收。需最新 PR Head Hosted CI、正式 Codex Review 與使用者 Merge 授權，Production disabled，G5 Restore 仍暫緩。

- 2026-10-30 P0 #34 **STAGING D1 工作已重新啟動**：使用者明確要求「照建議做」，優先實作真正餐廳系統 D1 業務功能，停止額外 Cloudflare 帳戶 / 雙人 Restore 演練迂迴；[#61](https://github.com/hun186/restaurant-business-poc/issues/61) 已作為延後方案關閉，現有 G5 Restore 不獲授權。新分支 `feat/staging-d1-readonly-overview-20261030` 基於 `main=4df4a1cf2b48e1bba3f30b5eed7d3b2a51d07dd1`；新增 `GET /api/overview` 真正 D1 只讀聚合 API：4 個 KPI（待辦／叫貨／維修／低庫存）、Owner/Manager/Staff SQL 級門市及本人範圍、停用門市即失效、stock_moves 帳本彙總、必須 preview-readonly + 有效 Session + v3 Contract；Production `disabled` 與 /api/command 503 保留。合成 Node SQLite / D1 wrapper 測試含跨店、停用、未授權、缺 Schema、失敗不洩 SQL；Runbook & README 同步。**尚未開放真正登入/寫入，尚未 Cloudflare 遠端 Staging E2E，不可寫成上線完成。** 新 PR 最新 HEAD 需 Hosted CI + Codex 正式 Review，未得使用者授權不得 Merge；PR #60 是另開的 G5 文件-only PR，仍 open，互相不要假設已合併。

- 2026-10-30 G5/#46 新 D1 機器實證：使用者執行全新的 [G5 D1 inspect Run #41046807367](https://github.com/hun186/restaurant-business-poc/actions/runs/41046807367)（2026-10-30 11:15Z／臺灣 19:15，main SHA `61912fb594173e61ae140c56914bf40c2fc20688`），`inspect=SUCCESS`、`drill=SKIPPED`，遠端日誌回報 `G5_DISPOSABLE_D1_PRISTINE_READONLY_PASS`、`remote_restore_rehearsal_verified=false`。依既有 CLI 完成 metadata、允許 Schema、quick_check、Time Travel Bookmark 唯讀檢查；和 Worker/Pages GET-only Binding inventory #41041385954 success 形成兩項機器實證。**仍不是人工確認無間接存取、無並行寫入或可執行 Restore；Cloudflare Dashboard Audit Logs/帳戶操作者與 GitHub Write Environment 保護仍未查到獨立證據。** Docs PR #59 branch 補進 B1 machine pass，B2 獨立人工維持 pending；更新後必須重新確認 latest HEAD Hosted CI/正式 Codex Review，需使用者另次 Merge 授權。D1 Restore、Migration、Production Write 仍禁。

- 2026-10-30 G5/#46 新實證：PR #58 經明確授權 Squash Merge，最新 `main=61912fb594173e61ae140c56914bf40c2fc20688`、Postmerge Verify #41039593794 **SUCCESS**。真正 Cloudflare GET-only [G5 綁定盤點 #41041385954](https://github.com/hun186/restaurant-business-poc/actions/runs/41041385954) 同 SHA **SUCCESS**，1 script、47 Worker versions、0 Pages projects、0 target D1 direct bindings，日誌 `G5_DISPOSABLE_D1_NO_DIRECT_BINDING_DETECTED_MANUAL_REVIEW_REQUIRED`。**機器盤點完成，但獨立人工 attestation=false、exclusive_use=false、indirect service access not certified、Restore 未執行、production_ready=false**。舊 disposable D1 `inspect` #40914927490 attempt2 於 10/29 PASS 空庫 Schema/quick_check/Bookmark，是過去快照非目前無並行使用者保證。本分支僅新增最新證據與人工安全覆核（Worker/Pages 部署與間接路徑、當下 D1 read-only inspect、Cloudflare Audit Logs/使用者/排程與維護窗口、GitHub Write Environment main-only/獨立 reviewer/Prevent self-review/無預置 Write token 等）Runbook 與記憶，**不執行遠端 API、Restore/Production Write、不替使用者填人工簽核**。GitHub Connector 無法核對 Cloudflare Dashboard／GitHub Environment 規則，單人 Repo 無法視為獨立 Required reviewer；需另行人工證明。文件 PR 須 CI／正式 Codex Review／另次明確 Merge 授權。

- 2026-10-30 G5/#46 NEW：PR #57 已經使用者明確授權 Squash Merge，`main=233a1c1b58c3865884456d95b8f321764ec35aa5`，Postmerge Verify #41027139504 success。新 GET-only Cloudflare Run #41027408751 使用正確 main SHA / attempt=1，**FAIL** `PAGES_LIST / PAGE_TOTAL_PAGES_INVALID`。PR #57 已允許 null/undefined，其他型別獨立 `PAGE_TOTAL_PAGES_TYPE_INVALID`，故目前錯誤可縮小為 *number* 非正安全整數，可能為 0／負數／小數，實際值不知。本分支僅在所有必要欄位經嚴格驗證且 `page=1,total_count=0,count=0,result=[]` 時接受 `total_pages=0`（空集合零頁假設），非空/其他錯誤仍 Fail Closed；合成測試、SHA256、runbook 同步，待 Hosted CI+正式 Codex+使用者再授權 Merge。不得宣稱遠端 G5 PASS，Pages deployed-version binding/人工證明和 D1 Restore 未完成。

- 2026-10-30 G5/#46：PR #56 已經使用者授權 Squash Merge，`main=70a07aab4f034ccf184385c5f53e0654f17a80ca`；Postmerge Verify #41023736114 **PASS 5/5**。新的真正 Cloudflare GET-only Run #41023956018（run_attempt=1, 正確 main SHA）**仍 FAIL**：`PAGES_LIST / VALIDATION_FAILED / PAGE_TOTAL_PAGES_INVALID`；因此不能歸咎舊 SHA。PR #56 只接受 total_pages undefined，實際還可能是 null／字串／0／其他非法值，日誌未揭露值。官方 Pages List API 宣告 total_pages optional，並未證實 nullable。本分支採窄幅相容：**undefined 或 null** 才視作省略該提示、掃描頁數由必要 validated `total_count/per_page` 計算；如提供數值則必須為正安全整數且一致，其他型別以固定不洩密 `PAGE_TOTAL_PAGES_TYPE_INVALID` 拒絕。資料完整性 Fail Closed 保持，新增合成測試和 SHA256，尚未驗證遠端 G5 通過、Pages deployed versions 未確證、Restore 仍禁。需 Hosted CI、正式 Codex、獨立使用者 Merge 授權才允許新 main GET-only Run。

- 2026-10-30 G5/#46：PR #55 已在正式 Codex 0 findings、Hosted Verify 5/5 後經使用者明確授權 Squash Merge，main `77db23f3e49b108c8246682546febcb35d2e6f9d`，Postmerge Verify #41019351188 PASS。最新真實 GET-only G5 Run #41020107558 **FAIL**：`PAGES_LIST / VALIDATION_FAILED validation_code=PAGE_TOTAL_PAGES_INVALID`。Cloudflare 官方 Pages List API 將 `result_info.total_pages` 明定為 optional（並不表示實際值必然缺失，代碼也可能因 null/類型錯誤）。本分支改成依強制驗證的 `total_count/per_page` 推算預期最後頁，API 缺少 `total_pages` 才允許推算；若提供任何不合法或不一致值仍 fail closed。完整逐頁 page/count/per_page/total_count/上限與 D1 Binding 及已部署版本的不確定性保留；測試、runbook、SHA256 更新。新 PR CI、正式 Codex Review 與獨立 Merge 授權均待完成；未操作 Cloudflare D1 Restore、Production Write、Migration 或擴權。

- 2026-10-30 G5/#46：main `019b74b30b582e630aa4ee78aac6a969d1790676`（PR #54 authorized squash merged；Postmerge Verify #41015489859 PASS）。真實 Cloudflare 唯讀 G5 Runs #41016132258、#41016228381 **均 FAIL**：`stage=PAGES_LIST reason=VALIDATION_FAILED`。先前帶 per_page 的 HTTP 400 未再出現，但現有代碼無法辨別是 `result_info` 缺欄位、頁數/計數不一致還是專案名稱。由於 Cloudflare API result_info/內部欄位允許選填，**不得放鬆完整分頁驗證並宣稱通過**。本分支加入只包含固定列舉的 `validation_code` 診斷、合成回歸、SHA256、runbook，讓下一輪遠端 GET-only Run 具體定位；並保留完整 Fail Closed、Pages deployed bindings 仍需另證、不做 Restore/Production D1 Write。此 PR 仍待 Hosted CI/Codex 與使用者 Merge 授權。

- 2026-10-30 G5/#46 NEW：PR #53 已正式 Codex 0 findings、Hosted Verify 5/5 PASS 後經使用者授權 Squash Merge，最新 main `62e43fce4ef8439c9039579ba8e12817cd5bc462`，Postmerge Verify #41009242292 PASS。其後真實 GET-only Cloudflare Run #41009848022 **FAIL**：`PAGES_LIST reason=HTTP_BAD_REQUEST bare_probe=OK page_probe=OK per_page_probe=HTTP_BAD_REQUEST`；同 Token 無 query/只 page=1 可以列出 Pages，有 `per_page=20` 的請求會 HTTP 400。**尚未完成綁定盤點**，原因以實證鎖定 per_page 參數，但後端為何回 400 尚未定論。本分支把 Pages 專案清單改為只使用 `?page=N`，逐頁驗證 API 提供的 server `result_info.per_page`（上限100）、page/count/total_count/total_pages、跨頁一致性與 MAX_PROJECTS 500，任何不完整均 Fail Closed；Worker Versions 保持 50。合成測試與 SHA256、runbook 同步。等待 Hosted CI、正式 Codex Review、另一次明確 Merge 授權；沒有進行遠端 Restore、D1 Write、Production Migration/login 或生產開放。

- 2026-10-30 G5/#46：最新 main `8fa3600c6a7586cdf598810db8d3a8dd98ac83df`（PR #52 Squash Merged，Postmerge Verify #41002428857 PASS）。新真實 Cloudflare GET-only Run #41002452609 **FAIL**，明確取得 `stage=PAGES_LIST reason=HTTP_BAD_REQUEST bare_probe=OK`。與同 Token 不帶 query GET 可成功對照，推進本分支**僅當第一頁 `?page=1&per_page=20` 400** 時，依序用 GET 對照無 query、`?page=1`、`?per_page=20`，固定回報 `bare_probe/page_probe/per_page_probe` 安全代碼，但**一律拋出原始 400 並保留未完成狀態**。原分頁完整性與 Pages deployed binding 人工關卡不放寬，新增合成測試、SHA256、文件。此分支 Hosted CI、Codex review、Merge 尚未完成；Restore / D1 Write / Production 啟用仍禁止。

- 2026-10-30 G5/#46：PR #51 已經 Codex 0 findings、CI 5/5 後 Squash Merge，main `111f302ad2f8c68102f3ab792ddc000f1a99f060`，Postmerge Verify #40998752737 PASS。正式 Cloudflare 唯讀 Run #40998874342 **FAIL**：`stage=PAGES_LIST reason=HTTP_BAD_REQUEST`；20 筆每頁仍失敗，未找到根因。本分支新增僅在 **Pages 第 1 頁 HTTP 400** 時一次 GET `/pages/projects`（無分頁參數）並只輸出固定 `bare_probe` 代碼；原始 paged 400 仍 Fail Closed，不以 bare GET 取代完整分頁，不洩露 HTTP 本文或 Token。同步測試、文件、SHA256 Manifest；Hosted CI／正式 Review／Merge 均仍待完成，使用者需另外明確授權 Merge。G5 Remote Restore、Production D1 及正式服務一律未核准。

- 2026-10-30 G5 #46：PR #50 已 Squash Merge main `5219b1259117b430cee0103dd44666790c949e59`，主線 Verify #40996277530 PASS；新手動 GET-only Cloudflare 盤點 Run #40997303708 **失敗**：`stage=PAGES_LIST reason=HTTP_OTHER`，此前 Worker 盤點未報錯但不代表最終完整通過。程式原本對 Pages Projects List 使用 `per_page=50`；本分支改用符合 Cloudflare 官方 API 範例的獨立 `per_page=20`、保留嚴格 total_count 分頁驗證、單獨辨識 HTTP 400、加多頁/缺頁合成測試及 SHA-256 閉鎖檔。**HTTP_OTHER 實際狀態碼不明，20 筆是待實測修正，不宣稱根因已查明**；未經 Hosted CI+正式 Codex Review 不得 Merge，且需使用者授權。未實際恢復、部署、移轉或寫入 D1，`G5_DRILL_RESTORE_APPROVED` 繼續關閉。

- 2026-10-30 P0 G5/#46：main= `0dd0484889f3332e9a84b4b9dfde97d5b6aa0326`（PR #48 merged，Postmerge CI #40973179539 PASS）。使用者回報 `d1-recovery-drill-write` 的非敏感 Variables 及 main-only 限制已設定，但不能由 Connector 驗證；單人維護，Required reviewers 不能作獨立雙人簽核。本分支新增 G5 Cloudflare Workers Script/Versions 與 Pages production/preview D1 Binding GET-only 盤點工具、main-only 手動環境、合成回歸、封閉 SHA-256 清單；PR Head Hosted CI/Codex 待核對，不擅自 Merge。新流程還需額外 GET-only Token／Environment，尚未實際遠端執行。未批准破壞性 Restore，無任何 D1 Write／Migration。

- 2026-10-30 G5/#46：以最新 main `938805ac0fa53fe7c0aa462b23e9b0292e8e5fcc` 為基底的安全加固分支新增每次執行都須確認的 Cloudflare 無 Worker Binding 與無並行使用者雙重 typed attestations；Workflow job guard、注入 Write Token 前 approval gate 與 CLI 三層 Fail Closed，增加未授權拒絕回歸與 SHA-256 閉鎖清單。已驗證 disposable 唯讀 Inspect #40914927490 Attempt 2 成功；遠端 Restore、Write Environment 實際保護與最小權限、加密異地備份、RPO/RTO、Production Login 仍未驗收；本分支 CI/Codex/合併另待核對，不得自行執行 Restore 或 Merge。

- 2026-10-30 / PR #41 G0 整合至最新 main（已含 PR #47 的隔離式 D1 Pin UUID）：新增固定 Cloudflare GET only 的 Worker/Domain/Zone 公開暴露面盤點、主線人工 Protected Environment 工作流程、synthetic total_count/多頁 fail-closed 測試及 reviewed SHA-256 allowlist。PR #41 前一 HEAD 903d15d 已通過 Verify 5/5、Workers Build 與 Codex 無 Findings；本整合 HEAD 須重新 Hosted CI + 正式 Codex Review，未通過前不可 Squash Merge。PR #47 已合併，但**未對真正 Cloudflare D1 API 做 remote inspect 或 Restore**。G0 仍未實際運行，Access / 正式登入寫入不可宣稱開放。

- 2026-10-30 P0 G5 / #46：使用者提供新建 disposable Cloudflare D1 UUID `cc3fe86d-1c46-4c2f-a399-0ec3c46d5198`。實際 main `32693574cdbc95838d5697e95a0ac76564ab23a2`，PR #45 已 Squash Merge，後續 Main CI #40906680916 completed/success 5/5 PASS，Workers Builds success。本次**獨立 Pin-ID PR** 僅改 `cloudflare/recovery-drill-target.json`、配套 tests、閉鎖 SHA-256 指紋與文件：固定新 UUID，防止 Production (`b882a6e8-0e56-49a6-bd41-1a6cadd726c9`) / Staging (`2c355bed-d9c3-449c-aa9b-1018f3bc1177`) 誤操作。**尚未由 Cloudflare API 實證名稱／UUID／後端／資料庫空白狀態**；GitHub PIN 驗證不代表遠端 inspect 成功。未建立或改動任何資料庫、未設定 Environments/Token、未執行 Restore/Migration/Owner/正式 login/write。PR Head Hosted CI/正式 Codex Review 尚待完成，使用者另需授權 Merge。下一步若 Merge，先配置保護的 `d1-recovery-drill-readonly` Environment 及獨立 Read Token，人工執行 `inspect`（`CHECK_DISPOSABLE_D1_READONLY`）；破壞性 `drill` 一律需不同 Write Environment、使用者另一明確授權。G5 Production 空庫 Run #40865818477 attempt 3 與 Time Travel Read-only Run #40872307187 均實證 PASS，但不是 Restore 實證。


- 2026-10-29 G5 Production Time Travel Read-only Run #40872307187 真實 PASS（metadata production backend/bookmark 與合成 SQLite），PR #44 Squash Merged main `468e64753db89be650def8a7dd735c67cdde93a9` 且 Postmerge CI #40870570004 success。**本次新階段**：新增只允許另經 PR 審核且固定 UUID 的全新 disposable Cloudflare D1 `restaurant-business-g5-disposable-recovery-drill` 執行的真正遠端 Restore 測試工具＋手動 Workflow＋合成 API 模擬測試。當前 `cloudflare/recovery-drill-target.json` 的 database_id 為 `PENDING_SEPARATE_REVIEWED_TARGET_PR`，全部遠端 inspect/drill 均 Fail Closed；使用者尚未建立新演練庫，也未授權任何 Remote D1 Restore。後續先人工建立獨立空庫、另開 PR Pin DB UUID 並 Review、設置分離的 `d1-recovery-drill-readonly` / `d1-recovery-drill-write` 受保護 Environments 與分離讀寫 Token，再手動 inspect 取得實際證據，最後需**另一次明確的演練庫 Restore 授權**才可跑 drill。Production/Staging DB ID 永遠被排除；沒有執行 Production Migration／還原／Owner/bootstrap，正式 Login/Write 繼續 disabled。獨立雲端演練也不能替代加密異地備份、RPO/RTO、Owner 恢復簽核。PR #41 G0 仍 Open、Issue #42 Cloudflare Workers Build 外部阻斷待單獨追蹤。新 PR CI/Codex 最新 HEAD 尚待核驗，沒有 Merge 授權。


- 2026-10-29 P0 #34 G5：PR #43 已 Squash Merge `ee3a5cceef7c496ab650810f0fe6fc3b26d11e16`，合併後 Main Hosted CI #40862923071 5/5 PASS；G1 Staging 遠端讀取完整性 Run #40854101717 PASS，G5 Production 原始空庫只讀 preflight Run #40865818477 Attempt 3 completed/success，log 有 `PROD_D1_PRISTINE_READONLY_PASS`，初始化 job SKIPPED。Production D1 仍無業務 Schema，未建 Owner，沒有執行 Migration/Restore；G5 `PROD_D1_RESTORE_DRILL_SIGNED_OFF` 不可設定。本輪新增 **獨立 G5 recovery readiness**：人工 main-only `d1-production-recovery-readonly-g5.yml`，於現有受保護 `d1-production-readonly` Environment 用 D1 Read Token 以 Cloudflare 固定 GET API 只讀查詢 Production D1 backend version=production 和 current bookmark；不輸出 bookmark。另做完全隔離的合成 SQLite VACUUM INTO 快照與還原測試；**此非 Cloudflare 遠端 Restore 實證**，也非加密異地備份及 RTO/RPO 已驗證。仍須新建完全獨立的 disposable D1、授權實際 restore 演練、確定帳戶 Free 7d/Paid 30d retention、異地備份加密及 Owner 復原簽核，才可考慮 Production apply。新 PR CI/Codex 最新 HEAD 待核對；不得未授權 Merge。PR #41 G0 未合併、Issue #42 Assets 10013 狀態需各自追蹤，正式 Login/Write 維持禁用。


- 2026-10-29 P0 #34/G5：真正 Staging G1 只讀 Run #40854101717 已完成 success，確認 schema v3、0001/0002、FK、單一測試 Owner（僅此子關卡 PASS）。Cloudflare Production D1 Studio 唯讀確認原始庫只有 `_cf_KV`，正式 Schema 尚不存在。新增 **Production D1 初始化防護流程**：main-only 手動 GitHub Actions 的 `preflight`（僅只讀）和 `apply`（需逐版40字 SHA、Environment 人工審批、復原演練簽核、G1 Run 审核、獨立最小權限 Token）模式，Production-only Wrangler config、不可與 Staging 混用、允許且固定 SHA 的 0001+0002 檔案、資料庫空庫與 quick_check 預檢、再次預檢、Time Travel bookmark 確認、postflight 驗證 22+1 表/3 indexes/0 user/0 stock/無 FK。現階段僅程式碼及合成回歸，未向 Production Cloudflare 發出任何 D1 查詢或 Migration、未實際驗證備份還原、未建立 Owner、不啟用 login/write。PR 待 HEAD Hosted CI/Codex Review、使用者明確 Merge 指令；Merge 不等於授權 Prod apply。PR #41 G0 Open 未 Merge、Cloudflare Workers Assets upload-session 10013 未確認解決（Issue #42）。


- 2026-10-29｜P0 #34 G1：PR #39 Squash Merge 28cf72e4b899135deb7dff4dfaf41f902f2e10fd，main Hosted CI #40832201411 completed/success 5/5 PASS。新增僅 main 手動 workflow_dispatch 的 Cloudflare Staging D1 遠端唯讀 Schema/Migration/0002 Index/FK/Owner 聚合筆數驗收，固定 STAGING_DB 及專用帳號、d1-staging environment、與 migration 共用 concurrency，secret 僅限 query 步驟，RUNNER_TEMP 暫存清理，不查任何用戶明細或密碼/token，不觸碰 Production。附離線驗證工具、合成測試與 SHA-256 封閉清單。此 PR 本身未實際呼叫 Cloudflare，遠端驗收只在合併後人工觸發才可建立 G1 證據。Access/Hosted CPU/Production migration/備份/Owner UAT 全未實證，Production Login/Write 仍 503。最新 HEAD CI/Codex Review 待核實，未授權不得 Merge。


- 2026-10-29｜PR #39 初輪 HEAD `0c8eeeec5dd26ffb755870d63a6a1c9882dce932` Hosted Ubuntu Node22/24 307/308 PASS、1 test assertion failure（`node:sqlite` 回傳 null prototype Row，deepStrictEqual 原型不一致，資料正確）。已修正測試使用欄位值比對而非 plain object deepStrictEqual，並更新 SHA-256 whitelist；新 HEAD CI 與正式 Codex Review 待複核，不得未經授權合併。


- 2026-10-29 P0 #34：PR #38 已 Squash Merge `5a2daeb2a63395fcfe1e90ce2393ccbfd4fb91b3`；合併後 Main CI #40825398666 啟動，實際結論須重新向 GitHub 核對。下一增量：D1 **盤點確認＋差額庫存流水＋稽核**內部原型，雙守衛 `CLOUD_AUTH_PHASE=preview-readonly` / `STOCKTAKE_WRITE_STAGE=internal-test-only`，**未接公開 Worker**。在 D1.batch 內以 NOT NULL constraint 重驗有效 Session/角色/門市/食材、盤點 pending、帳面與 expected_qty 差異不得超過 1e-6、禁止已有相同盤點 adjustment。差額為零不建立 stock_moves；差額非零建立一筆 adjustment 並驗證 confirmed 結果與最終庫存。合成回歸包含過期、跨店、競態與各階段故障回滾；並不代表遠端 Cloudflare D1／正式 Login／Access／備份／UAT 完成。待新 HEAD Hosted CI 與正式 Codex Review；未經使用者同意不得 Merge。


- 2026-10-29｜P0 #34：PR #37 Squash Merge `6b02c8a7b701ed2b1900f9ceb24afde7da5e3938`，合併後 Main CI #40813298768 5/5 PASS。本輪新增未接上公開 Worker 的 D1 多品項單據整張核准／收貨內部原型：由 SQL NOT NULL constraint 在 batch 交易內檢查完整品項、連號、同一門市與廠商、授權／Session、既有 stock_moves，任何異常必須觸發整批 SQL 交易回滾；收貨使用一個 INSERT…SELECT 全項入帳並檢查狀態，原則上避免 D1 0-row 不回滾缺陷。`GROUP_ORDER_WRITE_STAGE=internal-test-only` 與 `CLOUD_AUTH_PHASE=preview-readonly` 雙守衛。僅測合成資料、未操作 Cloudflare Remote D1，Production `/api/command` 仍 503。最新 HEAD CI／正式 Codex Review 和 Merge 待驗證／授權。


- 2026-10-29｜PR #37 HEAD `508248f166739288355739c82082b1d3a2d0b912` 首輪正式 Codex Review Completed，P2：Session 於批次建構時過期，兩次 condition() 採不同到期時間，D1.batch 將稽核/庫存記入但最終狀態更新 0 筆，卻已 Commit。本增量改用單一 `expiryCutoff` 傳至所有 SQL 述句；新增 Controlled Clock 模擬到期邊界，要求 audit + stock + status 全數同步成功；同步封閉 SHA 清單。修正後最新 HEAD Hosted CI 和正式 Codex 複審待驗，PR Open 未合併；正式 Cloudflare API 仍 503。


- 2026-10-29 P0 #34：已驗證 PR #36 Squash Merge，main `99450d54ba4a4114855bc8ed3c859543842281e0`；主線 Push CI #40793932322 5/5 PASS。下一增量為**不連接 public Worker**的 D1 單品項叫貨核准與收貨交易原型，必須 `CLOUD_AUTH_PHASE=preview-readonly` 且 `ORDER_WRITE_STAGE=internal-test-only`，使用合成資料測試權限、稽核、庫存流水和一次性驗收。整張多品項 POB 單拒絕逐行驗收；本增量不含進價/價格寫回、正式登入、D1 migration、真實 Cloudflare Access/Hosted CPU、業主 UAT。PR 未經使用者授權不得合併。


- 2026-10-29：PR #35 已 Merge `436b10ea8088b31b7294efb4960b4d69201247f8`；新 P0 D1 內部 Task 狀態改動增量：服務不接公開 `/api/command`，以合成 DB 測試 role/store/own task、雙重 internal-only guard、CSRF/Origin、D1 batch audit+task atomicity、無效/重複/撤銷 session。需 Hosted CI 與正式 Codex 複審；雲端 Production 仍只有 Demo，正式業主登入/資料異動/Access/Hosted CPU/備份及現場 UAT 未完成，PR 未經授權不可 Merge。

- 2026-10-29｜PR #35 首輪 Codex P2：非業主 SQL 過濾未排除停用門市（loadPrincipal 已排除，卻可透過剩餘 user_locations 讀取）。本次增量將 DB SQL scope、locations/staff_directory 統一只許 active 門市，新增已停用門市仍殘留 grant 的完整讀取回歸；更新 reviewed exact-byte hashes。新 HEAD CI/正式 Codex 複審待驗，尚未 Merge；正式環境維持 disabled，未操作 Cloudflare Production/D1。

- 2026-10-29｜P0 Cloudflare 正式營運優先：使用者明確要求先完成 Cloudflare 正式部署及業主真實營運，暫緩排班月曆。main 已 Squash Merge PR #33 `976859cd851da6cb917cf1b17594c49c0e4bf63b`、Push Verify #40735901964 5/5 PASS。已開 Issue #34 P0 放行清單。本 PR 先提供 D1 Preview Authenticated Read-only `/api/data` 對 tasks/stock/ingredients/門市及部分營運主檔的 SQL 層 RBAC 隔離測試，Production Auth/業務異動繼續 fail-closed；現場 Access/Hosted CPU、D1 prod migration/備份、真實 Owner 登入與 UAT 均 NOT_DONE。不得未授權 Merge。


- 新專案從水電業務管理系統 UI 參考與兩張餐飲版初稿開工，不能誤改水電 Repository。
- 首要目標：最新 main `40d3607789d3bc14ececd56fb6d7f1b69d6bfad9`（PR #30/#32 已合併，main Push Verify #40628721464 5/5 PASS）；Issue #31 實場 Windows 異機還原與 RTO/RPO 簽收 NOT_RUN。RB-006 跨日排班最小增量進行中：結束時間早於開始時間表示翌日、同員工跨日及跨門市重疊拒絕 409、表單與列表隔日提示，合成資料測試；不改 SQLite v3 或 Cloudflare。PR #33 初輪 Hosted CI PASS，Codex 找到日期上界 9999-12-31 P2；已修正四位數上下界並新增回歸，新 HEAD Hosted CI／正式複審仍待驗證，未授權不得 Merge；月曆、換班、勞動規則、請假衝突仍待後續。
- 部署政策：程式碼公開，但營運／人事資料嚴禁公開；本機 SQLite 與 Public Demo 必須分離。
- 使用者習慣：正式 Codex Review、逐輪 P1/P2 修正、Hosted CI 最新 SHA 驗證、未授權不 Merge。

## Recent Outcomes (2026-10-23; historical)

- 從水電 Repo 確認 Node.js + SQLite + 無外部 npm deps + RWD 設計路線。
- 建立餐廳 PoC 資料模型、角色與門市範圍、基本操作後端、瀏覽器前端、稽核紀錄。
- 本機 `npm run check` 11 項自動測試 PASS；2026-10-23 已透過 GitHub Connector 提交 24 檔至 PR #1 Draft；Ubuntu 22/24 的首次 CI 已 PASS，Windows 尚待確認。

## Open Handoffs（2026-10-27 更新；以下日期章節保留歷史狀態）

- 舊 PR #1 與 PR #7/#8/#9/#10 均已合併；這段的歷史開發/Review 訊息不再代表待處理 PR。下一輪先讀本文件 Current Focus 和 `.codex/backlog.md`；正式 Windows/業主簽收、異地備份、雲端 Access/Hosted CPU/production D1 尚未完成。
- 優先處理 `.codex/backlog.md` 的後續項目，不得將未完成報為完成。

### Public Vercel Demo handoff (2026-10-23)
- PR 分支新增 `vercel-demo/` 靜態虛構資料演示；與 `server.js` SQLite 正式 API 完全隔離，並提供重設入口。
- Hosted Vercel Preview 部署狀態需依最新 Vercel 專案/Deployment 實際查核，不得把 GitHub CI PASS 當成部署完成。
- PR #1 仍為 Draft，不得未經授權合併；生產環境的多人 RBAC/稽核仍需安全驗收。

### 2026-10-23｜本機 SQLite 備份系統增量（待 Host 驗證）
- 本次為使用者要求比照水電系統的備份功能，補「系統管理 → 備份管理」、業主限定 API、排程 Worker、SQLite v1→v2 安全升級、驗證過的快照及只清理自動版本。
- 資料摘要比對排除 Session、登入嘗試與備份元資料；如果上次自動備份存在且有效、持久內容無變更則更新自動檢查時間並跳過。手動備份仍保留；備份檔不進 Git/Vercel。
- 本機 Node 22 的 `npm run check`：22/22 PASS（含 11 項新備份專項），Hosted Ubuntu/Windows × Node22/24、正式 Review 與 Windows 實際還原尚待確認。
- 仍在 PR #1 Draft；**未取得使用者授權不可 Merge**。Public Vercel 示範站與本機資料庫備份互不相連。

## Pricing Integration Handoff (2026-10-23)
- 比照 menu-planner 的 ingredient_prices、dish_ingredients、cost preview 建立 v3；只有業主可修改共用菜品與配方；各主管可管理自身門市的歷史單價。
- 進貨驗收可選填單價並原子性保存；缺價／單位無法換算時絕不假設零成本。
- 備份 fingerprint 加入價格、菜品、配方，v2→v3 安全 migration snapshot。
- 沒有 AI 跨系統同步，亦非 FIFO/移動平均/POS 實際毛利。見 docs/菜單價格與成本試算.md。
- 此項開發分支 feat/menu-pricing-costs-v3，未經使用者同意不能 Merge。

## 2026-10-23 PR #2 Codex P1 修正
- 針對最新 Code Review `c3f4ed5` 的未解 P1，v2→v3 升級前以獨立記憶體 SQLite 的版本化 Schema 合約核對全部 v2 資料表及具名索引的完整建表 DDL，不再只檢查少數表是否存在。
- v1→v2 與 v3 開啟亦核對必要舊 Schema；異常時關閉 SQLite，拒絕自動修補、建立 migration snapshot 或更改 `user_version`。
- 新增 `repairs`、`stocktakes`、`evaluations` 遺失、欄位遺失、索引遺失及 v3 殘缺的回歸測試；本機對應設計驗證 38/38 PASS。以本 PR 最新 HEAD 的 Hosted CI 與 Codex 複審為最終依據。
- PR #2 仍為 Draft 且依賴 PR #1，未授權不可 Merge。

## PR #2 最新 Codex P1/P2 修正（2026-10-23）
- 驗證既有 v3 所有版本化 DDL，包括 ingredient_prices、menu_dishes、dish_ingredients 的欄位、FK/CHECK 和具名索引；破損時拒絕啟動，不自動補建。
- v1/v2 preflight 拒絕已出現的較新版物件（含 backup_settings 和 v3 索引），避免不正確的 migration snapshot。
- 新增價格欄位缺失、配方/價格索引缺失、v1 與 v2 混入新物件的回歸測試；本機 Node 22 合計 44/44 PASS。正式 Hosted CI / Codex Review 依 PR 最新 HEAD 核對。
- PR #2 Draft stacked PR，不可未授權 Merge。

## 2026-10-23 PR #1 Codex P1/P2 修正
- 修補庫存任意入庫繞過核准（僅有已核准單可驗收；業主能單次建期初庫存），新增門市授權即撤銷受授員工 Session。
- 將跨門市/員工表列權限篩選移至 SQL LIMIT 前；修復使用者加授門市表單、員工重設密碼錯誤登出。
- 備份中斷清理受解鎖 finally 保護；使用 realpath 避免 symlink/Windows Junction 嵌入營運資料資料夾。DATA_DIR 已在 PR #1 HEAD 的 server.start 套用。
- 新增針對上述問題的回歸測試。以新 HEAD 的 Hosted CI/最新 Codex Review 為準。PR 不可未授權 Merge。

## 2026-10-23 PR #1 Codex 後續 4 個 P2
- 總覽 KPI 以具門市/員工範圍的 SQL COUNT 計算，不受列表 500 筆限制，涵蓋訓練未完成、待處理工作/叫貨/維修與逾期工作。
- 備份完整性納入 sessions/login_attempts 必要結構，但 fingerprint 繼續排除易變登入狀態。
- 逾期且截斷的普通鎖定檔可安全回收；活躍 PID 或尚未逾期則拒絕重入。
- v1→v2 migration snapshot 在目錄建立前重用 getPaths canonical containment，保護 symlink/Junction 祖先。
- openDb 失敗時確實關閉 DB handle；本機 Node22 npm run check：32/32 PASS，正式 Hosted CI 與 Codex 以最新 HEAD 為準。未經許可禁止 Merge。

## 2026-10-24｜Codex PR #1 v1 升級前完整 Schema P2
- v1→v2 在建立遷移快照前對照 db/schema.sql 的完整 v1 結構（17 張必要表、具名索引及 DDL 約束），拒絕缺少 sessions/login_attempts、必要索引/欄位與誤置的 v2 backup_settings。
- 不符合時保持 user_version=1，不建立備份目錄或資料庫更新；補上破壞性回歸測試。本機 38/38 PASS，Hosted CI 與最新 Codex Review 待核對，未授權禁止 Merge。


## 2026-10-24｜PR #2 與 PR #1 安全相容整合
- 將 PR #1 最新 v1 升級前完整性驗證、canonical 備份路徑、庫存核准驗收、期初庫存、Session 與 UI 修正帶入 v3 定價分支。
- 明確拒絕 stock.purchase 直接入庫；價格僅在核准單 order.receive 驗收時與 stock_moves 原子性寫入，保留歷史價格與毛利估算。新增對應價格回歸。
- 原 PR #2 Review 無 Findings，但舊分支與 PR #1 基底分歧且存在安全回退風險；本整合需以最新 HEAD 的 Hosted Ubuntu/Windows CI 和正式 Codex Review 再確認。PR #1/#2 均不合併至目標分支。

## 2026-10-24｜PR #2 跨版本測試修正
- Hosted Ubuntu Node22/24 首輪指出 4 項測試失敗：PR #1 v1 fixture 在 PR #2 v3 新庫未移除 v3 價格表，致 preflight 提早拒絕；另備份結構驗證的錯誤訊息正確但錯誤 code 斷言過嚴。
- 已修正測試 fixture 先移除 v3 價格表、保留需要驗證的 v2 部分升級表，並驗證缺表/缺索引的確切訊息；未放寬任何資料庫驗證或重新開放 stock.purchase。Hosted CI 須以後續 HEAD 為準。

## 2026-10-24｜PR #1 新 3 P2 同步至 PR #2
- 將 PR #1 最新唯讀 preflight（v1/v2/v3）、保留 SQL quoted literals 大小寫的完整 DDL 比對及備份 Schema 驗證整合至 v3；完整檢查 price/recipe 及登入欄位、具名索引。
- 新增 v3 備份破損欄位/索引、v1 quoted CHECK 與 WAL 無副作用回歸。仍禁止 stock.purchase 直接入庫，只有核准單 order.receive 原子寫入價格/庫存。
- PR #2 只同步相依分支 commit，未變更 PR base 或合併 PR；正式 Hosted CI/Review 需重新驗證最新 HEAD。

## 2026-10-24｜正式 Review P1／P2 修正（Session race / POSIX 備份權限）
- P1：HTTP `/api/command` 和 `/api/backups` POST 在 `await parse(req)` 後重新查 Session、角色與 CSRF，改用新的授權主體執行資料異動／稽核，防止慢速 body 期間被降權仍可異動。
- P2：`backup-acl.protect()` POSIX 分支在既有備份資料夾由 SQLite VACUUM INTO 寫入前套用並驗證 0700；檔案套用 0600。使用 O_NOFOLLOW + descriptor 防止 chmod 跟隨替換 symlink。migration 同樣在快照產生前執行 protect。
- 新增 HTTP 暫停 body 後撤銷 Session 的回歸測試，以及一般／升級備份預建 0755 目錄在 VACUUM 前必須變 0700 的測試。CI 與正式 Review 須以新 HEAD 為準，無授權不得 Merge。

## 2026-10-24｜PR #2 與 PR #1 HEAD 1551fb5 相容同步
- PR #1 最新 Head 正式 Codex Review 無重大 Findings，Hosted Ubuntu/Windows × Node22/24 4/4 PASS。
- PR #2 由於 PR #1 後續 auth race 與 POSIX 備份權限修正，已在本分支同步最新 server、backup ACL、HTTP regression；v3 備份測試沿用 PR #1 兩個 VACUUM INTO 前 0700 權限測試，並調整 v1 fixture 移除 v3 價格／配方表。
- 保留 v3 價格、配方、已核准單 order.receive 原子入庫/進價及 stock.purchase 禁止直接入庫；不變更 PR base，不合併至 main。
- 需以本次同步的新 HEAD CI 及正式 Codex Review 重新驗收，未經使用者授權不可合併。

## 2026-10-24｜Vercel Demo 菜單與成本功能（新 PR）
- 新增獨立 browser-only `pricing-demo.js`，以虛構歷史價及菜品配方計算跨門市材料成本、毛利、缺價和庫存估值，沿用現有 Mock API/sessionStorage，不連真實 SQLite。
- Demo 加入「菜單與成本」與「食材歷史價格／庫存估值」選單，允許新增價格、菜品、改售價、調整配方；核准叫貨後可驗收入庫並選填進價。
- 禁止過時 Demo `stock.purchase` 直接入庫操作；可對未有庫存的食材建立單次期初庫存，保留虛構資料警語和重設入口。
- 新 PR 須通過 Hosted CI、正式 Codex Review 及使用者 Merge 授權；Vercel Connector 此前對該 Team 回 403，正式部署仍須核對，不能提前聲稱已上線。

## 2026-10-24｜RB-015 Vercel 虛構智慧備份教學（新 PR）
- 依使用者要求，對 Vercel Demo 新增「系統管理 → 智慧備份示範」。`vercel-demo/backup-demo.js` 只保存模擬設定和版本 metadata 至 sessionStorage，`backup-demo-ui.js` 支援快轉下次到期、跳過未變更資料、手動版本、版本輪替及刪除；所有操作均明確標示無實際 SQLite、無下載還原、無背景排程。
- 新增 `/api/demo-backups` mock only，正式 `/api/backups` 與 SQLite 未更動。示範指紋以虛構營運資料序列化內容比較，不聲稱具備正式 SHA-256 快照完整性驗證。
- CI/Review/合併與 Vercel 實際部署需個別確認；未經授權不得 Merge。

## 2026-10-24｜本機版登入畫面 currentTarget null 修正（新 PR）
- 使用者提供本機 owner 登入截圖，錯誤 `Cannot read properties of null (reading 'reset')`。根因是 `public/app.js` 登入 submit handler `await api('/api/login')` 後才讀 `e.currentTarget.reset()`，瀏覽器事件 dispatch 結束後 currentTarget 已為 null，成功登入卻在前端拋錯。
- 在 await 前保存 `const form=e.currentTarget`，成功後 `form.reset()`；同步修正 Vercel Demo 共用程式碼。新增模擬真實 event.currentTarget 非同步失效的回歸測試；不更動登入憑證、Session、資料庫 Schema 或備份。Hosted CI／最新 Codex Review 需另驗收；無授權不得 Merge。

## 2026-10-24｜Owner 初始密碼遺失之本機復原工具（新 PR）
- 使用者反映首次 owner 隨機密碼只於第一次啟動視窗顯示，未抄寫即無法再次取得。密碼以 scrypt 雜湊儲存，不可反查；已有 Session 可在「變更密碼」設定新密碼。
- 新增僅本機互動式 `node tools/reset-owner-password.js`，使用 `DATA_DIR` 定位現有資料庫。執行前要求停止 Node 服務、鍵入 `RESET owner`。拒絕不存在或不可信 `.installed`／SQLite、非 v3 或 owner 非唯一有效等情形；先驗證備份，再交易更新 owner 密碼、撤銷其 Session／登入限流狀態並記錄不含密碼的稽核。
- 不新增任何可匿名呼叫的 Web password-reset endpoint、不修改正式 SQLite schema，也不可刪除既有資料。增加成功復原、非破壞性備份失敗／缺 DB／停用 owner 等回歸測試。正式 Hosted CI / Codex 審查與使用者 Merge 授權須以最新 SHA 為準。

## 2026-10-24｜RB-019 / RB-020 安全稽核來源 IP＋Excel 匯出／列印（新 PR）
- 使用者要求安全稽核 IP 欄，以及比照水電系統提供多工作表 Excel 匯出、特定資料列／欄位列印。
- `src/request-ip.js` AsyncLocalStorage request context，來源一律 socket.remoteAddress，絕不信任任意 XFF／X-Real-IP；預設 local loopback 127.0.0.1 而非外網 IP。audit detail 新增 source_ip，查詢投影 ip_address，登入失敗也留下；不變更 Schema，舊資料無法補 IP。
- `public/xlsx-lite.js` 沿用水電系統無套件 OOXML writer；`public/report-ui.js` 報表頁採既有角色與門市保護的 API 取得資料，支援單頁／多工作表、欄位與關鍵字／日期篩選及列印預覽；不等於全量歷史。
- 新增來源 IP／不可信標頭、RBAC、Excel ZIP/XML／欄位過濾回歸測試。CI／Codex Review／Merge 授權狀態依 Hosted HEAD。

- Vercel Demo 同步新增虛構 Excel／列印操作及測試用稽核 IP `192.0.2.20`，只用 sessionStorage 假資料，無真實帳號授權、SQLite／真實來源 IP；需確認 Vercel Preview／Production 獨立部署狀態。

## 2026-10-24｜PR #8 最新 Codex P2：共用電腦登出後殘留報表可遭 Ctrl+P 列印
- Hosted 最新 Review HEAD `4408efa` Completed 找出 P2：報表列印 CSS 隱藏登入遮罩但顯示舊 `#report-print-preview`，業主登出後共用電腦仍可印出稽核／人事資料。
- 修補本機正式版與 Vercel Demo：showAuth(true) 即清空 main、modal、S.cache／filter／身份，更新 authEpoch，對 body 設置 auth-locked；登出按下即開始 API 並同步鎖定畫面，回應失敗提醒伺服器登出未確認；print CSS 在 auth-locked 狀態一律隱藏 main／預覽，對殘留非同步 DOM 也 fail closed；匯出／列印非同步待命若權限階段變化即中止。增加 Node VM 回歸測試模擬共享終端 Ctrl+P 與登出未完成的非同步流程。仍須最新 Hosted CI、Codex Review，未授權不得 Merge。

- 2026-10-24 Codex 新 P2（HEAD 2b7f277）：舊 logout Set-Cookie 清除可能晚於新 login Set-Cookie，導致新登入 Session 被抹除。正式版與 Demo 新增 logoutInFlight Promise，登出按下同步清畫面／鎖定列印不變；新登入 submit 須先等舊登出請求完成才發送 /api/login，登出失敗亦不得永久卡住；加入 VM 延遲登出回應回歸測試。待 Hosted CI／Codex 複審。

## 2026-10-24｜多品項叫貨與供應商自動分單＋LINE 半自動草稿（新 PR）
- 業主提供先前系統三張畫面：員工盤點→自動整理叫貨→主管核准→依廠商分單→複製 LINE 文字或開啟分享，員工自行按送出。依官方 LINE 文件用 `https://line.me/R/share?text=`，不做自動傳送或假造已讀／已送狀態。
- 不更改嚴格版控的 v3 SQLite Schema：沿用 purchase_orders 每筆一食材，新的多品項群組以 `POB-<randomUUIDhex>-001` 等內部行號與共同 `POB-<randomUUIDhex>` 廠商主單號表示。原始舊單完全保留；同一供應商／門市的多行在交易內一併核准、取消、驗收入庫，逐行 reference_id 防重複，維持後端角色與門市 scope。
- 供應商建議源自門市最近有效歷史價格供應商；可明確覆寫，缺廠商須人工輸入，正式供應商主檔／自動推估安全庫存缺口／外部傳送回執後續可再擴充。
- 新 `src/order-batches.js`、`public/order-batch-ui.js`、`/api/order-batch` 及虛構 Vercel Mock。此為 PoC 功能，需實際 Hosted CI、Codex Review 與 Windows／LINE 操作驗收；未授權不可合併。

- PR #10 Codex 最新 HEAD 8d5ac3 3 個 P2：廠商預覽回應晚於登出可能重開敏感 modal，已於 start/preview/submit/action 檢查 authEpoch+userId；補貨建議等待 API 時若門市由 A 改 B，改成丟棄舊結果；Vercel Mock 新版整張驗收支援各行有效價格先完整驗證才變更庫存，失敗則還原虛構資料 snapshot，不會部分入庫。正式與 Demo UI 同步；補回歸後依最新 SHA 重新送 Review。

- 2026-10-24 PR #10 最新 Codex Review P2：整張批次驗收 UI 缺失逐項進價欄，導致不能如舊 `order.receive` 保留此次進價與庫存關聯；已在正式版和 Vercel Demo 共用 `order-batch-ui.js` 主管驗收視窗加入各行選填進價（元）、進價單位、生效日，送出 `prices[orderLineId]`；空白價不建進價，資料完整性由正式 backend 與 Demo 全張原子交易強制檢查。
- 同輪 P2：Vercel Demo 同日更換供應商的建議選錯舊廠商；供應商排序加入原始 `ingredient_prices` 陣列 index 的同日最新記錄 tie breaker，比照既有 `pricing-demo.js`。需針對最新 HEAD 重新驗證 Hosted CI 與正式 Codex Review，不可沿用舊結果。未授權不得 Merge。

- 2026-10-24 PR #10 Codex P2 (HEAD 98c869c)：`<input type=number>` 在使用者輸入未完成（如 `1e` 或 `-`）時可能 DOM value='' 而 validity.badInput=true，舊判斷誤當自願留空，造成庫存驗收成功但想填的進價未建立。正式與 Demo 先檢查 validity.badInput／checkValidity，再判斷真正空白才跳過，且驗價時再檢查單位／日期有效性；加入模擬瀏覽器 invalid field 及實際按驗收按鈕回歸，確保整張不送出 API。需重跑最新 Hosted CI 與 Codex Review，不得未授權 Merge。

## 2026-10-24｜PR #10 最新 Codex P2：重複快速提交多品項叫貨

- GitHub HEAD `caebe207` 的正式 Codex Review **Completed**，7 個 thread 中 1 個新 P2 未解：`public/order-batch-ui.js` 尚未阻止使用者在首次 `order.batch-create` 回應前連按兩次送出，導致後端建立兩張不同 UUID 的採購申請。
- 已在 `public/order-batch-ui.js` 及 `vercel-demo/order-batch-ui.js` 同步：提交事件一開始阻止重入，通過前端驗證後、發出 API 前同步設定 `submitting` 並 disable 按鈕；API 拒絕後才解鎖允許重試；API 已成功時保持鎖定，即使後續刷新列表失敗也不再重送。
- 新增 `tests/order-batch-double-submit.test.js`，使用 VM 非同步延遲回應重現連點、確認只有單次 API，失敗可重試；成功後刷新失敗亦不可重送。程式＋測試 HEAD `4f8cf235f03f6a731301a7e22927bffd23ff2056`，**不得以其前代 `caebe207` 的 Hosted CI PASS 代表新 HEAD PASS**。
- 後續：查最新 HEAD Ubuntu／Windows Node22/24 Hosted CI；對新 Finding 回覆與 Resolve；提交最新 HEAD 的正式 Codex 複審，確認是否有新 P1/P2。Vercel Preview 目前每日部署額度失敗，與 GitHub CI 分開看。PR #10 仍 Draft，沒有 Merge 授權，Windows／LINE 真人操作未驗收。

## 2026-10-24｜PR #10 新 P2：舊叫貨請求清空新草稿視窗

- 最新已核實 Codex Review：HEAD `2c31530c818b01c47f54bbfaebf4ae9742c7b8fd` **Completed**，新 P2：送出舊叫貨表單後，若在 API 回應前取消、再開啟新表單，舊 API 成功會誤用共用 `#modal-root` 清空新草稿；Review Thread `PRRT_kwDOVUuF1c6v5B4c`。
- 已針對 `public/order-batch-ui.js` 與 `vercel-demo/order-batch-ui.js` 在 submit closure 捕獲實際 DOM form；API 成功、失敗或驗證錯誤時要求 `ownsModal()`（帳號／epoch 未變、modal 可見且當前 form identity 相同），只允許原表單被關閉／解鎖／提示。舊請求仍可能在後端建立單據，這項修正只防止舊結果毀損新 UI，**不宣稱網路請求已取消**。
- 新增 VM 重現：舊表單送出後關閉再建立新草稿，舊成功不得清除新表單；舊失敗不得解鎖或顯示舊錯誤；最新表單仍可提交成功。測試涵蓋正式與 Demo。新 HEAD 的 Hosted CI／正式 Codex Review 待依提交 SHA 核實；前版 PASS 不代表新 HEAD PASS。
- PR 仍 Draft、未經使用者授權不可 Merge；Windows 與 LINE 真機操作、Vercel Preview 部署仍待另行驗收。

## 2026-10-24｜PR #10 新 Codex P2：整張狀態操作與補貨建議須綁定原 modal

- Review HEAD `3bd2bb8d0f13ca156eff7232c6d427ef00770256` **Completed**，新兩項 P2：`PRRT_kwDOVUuF1c6v5Hm4` 舊「主管核准／整張狀態操作」回應可能清空後開的新叫貨草稿；`PRRT_kwDOVUuF1c6v5Hm5` 舊補貨建議在同門市重新開表單後可能填入新草稿。兩者皆在正式版與 Demo 可重現。
- 已在兩份 `order-batch-ui.js` 新增來源 modal instance 檢查：補貨回應先比原 `#batch-form` 實例，再比門市；整張狀態操作回應須比原 `.order-batch-modal` 實例，登入 epoch／帳號亦不變，才可清除畫面及更新 UI。舊失敗亦不能覆蓋新視窗提示。
- 新 `tests/order-batch-modal-lifecycle.test.js` 以 VM 延遲 API 模擬主管核准成功／失敗與舊庫存回應跨表單污染、驗證新視窗保留輸入；`tests/order-batches.test.js` 同步補齊既有進價輸入測試的 modal element 模擬身份，不放寬價格驗證。
- 初版測試 HEAD `95c16db` CI Ubuntu Node22/24 數字價格既有 fixture 失敗（模擬 modal 無實例），已於 `31f317fb` 調整測試；最終 Hosted CI 及正式 Codex 複審**尚須以最新 HEAD 重新核實**。不得沿用前代 PASS。
- PR #10 保留 Draft／OPEN，未經使用者授權不可 Merge。LINE 真機與 Vercel Preview 實站仍未驗收。

## 2026-10-24｜PR #10 P2：初始 GET 開窗覆寫較新的叫貨草稿

- 最新 Codex Review（HEAD `91826043f021485f6c028d85560d3597393a7970`）已 **Completed**，新增一個 P2：`PRRT_kwDOVUuF1c6v5QmB`。舊 `preview()` 的初始 GET 等待回應期間，使用者已 `start()` 開啟新草稿，舊 GET 回來仍會 `show()` 覆蓋新表單；既有 `ownsPreview()` 只保護預覽建立後的狀態 API，不能攔截這條路徑。
- 已修改正式版與 Vercel Demo 的 `order-batch-ui.js`，共用模組內 `openGeneration`，`start()` 與 `preview()` 在登入權限確認後同步取得下一個 generation；所有初始 GET 回應必須確認仍為最新 generation 及原登入主體，才可 `show()`，避免舊預覽／舊建單要求蓋掉新表單。原有表單提交、主管操作、補貨建議 DOM identity guards 保留。
- 新增 `tests/order-batch-opening-generation.test.js` VM 延遲 API 回應，雙版測試（1）舊預覽 GET 晚於新建單表單、保留數量與供應商；（2）舊建單 GET 晚於新預覽；（3）兩次預覽 GET 逆序回應時只顯示最新預覽。修正程式與測試已提交至 `dd50fea7e03ea12ea63357cad9ee173c8b12aedc`，該 HEAD Hosted CI 仍須完成最後核實。
- 此修補僅阻止舊回應改動新 UI，不聲稱已取消發出的 HTTP 請求。新 SHA CI 完成後需回覆／Resolve 原 P2 並正式複審。PR 仍 Draft、未授權禁止 Merge；Vercel Preview／LINE 真機操作未驗收。

## 2026-10-24｜PR #10 最新 Codex P2：舊廠商預覽覆蓋既有單品項表單

- Review HEAD `01e93916cf665f00f135552f49317e5a5b16c98e` 正式 **Completed**，新增 P2 `PRRT_kwDOVUuF1c6v5U8r`：舊 `OrderBatchUI.preview()` 初始 GET 尚在等待時，使用者開啟原有 `app.js showForm('order.create')` 單品項叫貨表單並填寫，因該入口未增加批次模組的 `openGeneration`，舊回應仍覆蓋共用 `#modal-root`，導致資料遺失；正式／Demo 皆可重現。
- 已在正式及 Demo 共四個 UI 檔改用 DOM 根節點共用 `__openTicket`：`order-batch-ui.js` 的 start/preview 在 await 初始 GET 前 claim ticket，回應後比對；`app.js showForm` 在 await getLists 前先 invalidate ticket，回應後比對 ticket/登入 epoch/帳號才開窗；原兩版 modal Close／背景關閉、auth overlay 清空視窗時同步 invalidate，防止已關閉後舊 GET 再開啟。保留既有 DOM identity guard，沒有變更交易或權限。
- 新增 `tests/order-batch-shared-modal.test.js`，使用兩版真實 `showForm()` 函數與真實 OrderBatchUI VM：舊批次預覽 GET 延遲→原有單品項表單開啟且其輸入保留；舊單品項 getLists 延遲→新批次預覽成功且不被舊表單覆蓋。代碼 Commit `0d9e5b65`，測試補至 `9fbda867`。需用**最後 HEAD** 核對 Hosted Ubuntu/Windows Node22/24 CI，再正式回覆/Resolve P2 並重送 Codex Review，不能沿用先前 Completed。
- PR #10 繼續 Draft，未取得使用者明確同意不得 Merge；Windows 真機及 LINE 人工流程仍待驗收，Vercel Preview 部署限額需另查。

## 2026-10-25｜D1 首輪基礎建設（RB-023，等待 CI／Review）
- 已核對 PR #12 合併後的 `main`；Cloudflare Preview 基礎路由可用，正式 API 仍 Demo-only，未綁定 D1。
- 新分支 `feat/cloudflare-d1-foundation-20261025`：以現有 SQLite v3 Schema 轉換 D1 初始 Migration，禁止 `IF NOT EXISTS` 掩蓋非空資料庫，保留 FK/CHECK/index、建立 `cloud_schema_contract`。不匯入真實資料、不建立預設 owner、不改本機 SQLite。
- 增加 D1 只讀結構探測，只有 DB 綁定時檢查 Schema，仍一律 `production_ready:false`；提供正式／Preview 分離綁定設定範本、Migration 操作 SOP、Node SQLite parity/FK/拒絕重複初始化測試。
- 使用者已建立正式 `restaurant-business-prod`（ID `b882a6e8-0e56-49a6-bd41-1a6cadd726c9`）與測試 `restaurant-business-staging`（ID `2c355bed-d9c3-449c-aa9b-1018f3bc1177`）D1。PR #13 已提交根目錄 `wrangler.jsonc` 正式/Preview 分離綁定、`wrangler.preview-migrations.jsonc` 僅 staging 的遷移設定、綁定隔離回歸和安全 SOP。**沒有遠端執行 Migration 的 Cloudflare 帳戶操作權限**，也尚未完成真實營運 API、Google Drive 備份或業主登入。新 HEAD Hosted CI／Codex Review 尚需確認、不得未授權 Merge。

## 2026-10-25｜GitHub Actions staging-only D1 Migration 工作流
- 在 PR #13 新增 `.github/workflows/d1-staging-migration.yml`（workflow_dispatch ONLY，限制 main、必填 `APPLY_STAGING_ONLY`、Environment `d1-staging`），並新增 `tools/check-cloudflare-staging.mjs` 只讀 preflight 及 migration 後完整性校驗。
- 使用者正在設定 Cloudflare Token / GitHub Secrets；**不能宣稱已確認 Token 存入 GitHub，亦不能宣稱 workflow 或遠端 D1 migration 已執行**。
- Workflow 確認 Cloudflare 帳號 ID 和兩個不同 D1 UUID；preflight 拒絕 staging 既有任何使用者 table/d1_migrations；僅對 STAGING_DB 執行 migration，後測 v3 contract、表集合、FK 及無 owner。環境審查規則需 GitHub Settings 額外設定才會生效。
- 本次 Commit 後需以最新 PR HEAD 驗證 Hosted CI／Cloudflare Preview 與正式 Codex Review；PR #13 尚未經使用者授權 Merge。正式 D1 不可自動 Migration。

## 2026-10-25｜PR #13 最新正式 Codex P1 `_cf_KV`
- 使用者已在 GitHub 建立 `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` 兩筆 Secrets（值不讀取、不能聲稱 API 存取已驗證）。
- 正式 Codex Review HEAD `4e914e7` Completed 發現 P1：新建立 D1 預設包含系統保留表 `_cf_KV`；staging Migration preflight/postflight 僅排除 `sqlite_%` 會誤判空庫／Schema 不符。
- 已在 `.github/workflows/d1-staging-migration.yml` 的前後兩個只讀 SQL 查詢排除 `_cf_KV`，`tools/check-cloudflare-staging.mjs` 統一只過濾此精確系統表（不過度排除未知表、保留 d1_migrations 非空拒絕），測試增 `_cf_KV` 單獨存在、與業務表/ledger 並存及未知表。後續必須檢查最新 HEAD CI、Cloudflare Preview、正式 Codex 複審，處理 Findings 並確認後才可請求使用者 Merge；**目前未執行遠端 Migration**。

## 2026-10-25｜RB-025 Cloudflare 認證基礎（尚未合併）
- 2026-10-25 staging D1 Run #40172089719 遠端 Migration `0001_initial_v3.sql` 成功，30 SQL commands + `STAGING_ONLY_VERIFY_PASS`；使用者實測 Preview `schema_only`，正式 D1 未移轉。
- 新分支 `feat/cloudflare-auth-foundation-20261025`：`cloudflare/auth-core.mjs` WebCrypto PBKDF2(600k SHA-256, 16-byte salt) 測試用密碼介面、Host-only Session Cookie 與 SHA256 token、Session expiration/user.active、Origin/CSRF 檢查、Owner/Manager/Staff + active locations 範圍；`cloudflare/identity.mjs` 唯讀 `GET /api/me`，僅 Worker Preview `CLOUD_AUTH_PHASE=preview-readonly` 可用，Production `disabled`。其他 login/logout/command API 仍 503，沒有啟動真實密碼 API 或任何 schema 變更。
- 既有 Node `scryptSync` 密碼不可直接當 PBKDF2 使用；Workes Free CPU 10ms 限制及未來密碼初始化、登入限流／稽核要另驗測。下一步為 PR Hosted CI、正式 Codex Review、修 Findings，使用者明確授權才 Merge。

## 2026-10-25｜PR #15 staging D1 單次 Owner 建立（STAGED，未執行）
- PR #14 `afd5ac01` Codex Code Review Completed / 無 Findings，CI 4/4 PASS、Preview Build/Deployment PASS；仍 OPEN Draft，使用者只說「繼續」，未授權 Merge。
- 為避免阻塞後續業主登入，另開 Stacked PR #15 分支 `feat/cloudflare-staging-owner-bootstrap-20261025`，基於 PR #14：人工核准 GitHub workflow `d1-staging-owner-bootstrap.yml`，新 `tools/cloudflare-staging-owner.mjs` 及獨立回歸測試；命名 `STAGING_OWNER_PASSWORD` 的環境 Secret 尚未要求使用者設定，切勿貼入聊天或 repo。
- 僅在已初始化 v3、無使用者與營運紀錄之 `restaurant-business-staging` 才可產生第一位 Owner，驗證唯一 active owner / FK，絕不操作 production D1 或把明文／密碼 hash 放入 GitHub logs；此工作流程目前未執行。
- 修正 `tools/check-cloudflare-staging.mjs` 被其它工具 import 會意外執行 CLI 的副作用，改 direct-script guard。
- Cloudflare Workers Free HTTP CPU 10ms；PBKDF2 600k 是否適合 Worker 需另行真機測試，不能把 Github Runner 生成成功當成正式 Login ready。PR #15 必須以最新 Hosted CI、Preview、正式 Codex Review 驗證，待使用者分別授權 Merge #14 與 #15，再由使用者手動觸發 Owner 初始化。

## 2026-10-25｜staging Owner 初始密碼下限改為 12 字元（獨立 PR，未合併）
- 使用者明確要求將 staging Owner 一次性初始化的 `STAGING_OWNER_PASSWORD` 最小長度由 20 改為 12（上限維持 256），不是放寬至 8；原雲端 `cloudflare/auth-core.mjs` 的密碼雜湊函式本來就要求 12～256，不需修改正式 Worker 登入（目前仍停用）。
- 新分支 `fix/staging-owner-password-min12-20261025` 修改 `tools/cloudflare-staging-owner.mjs` 的輸入下限與錯誤訊息、`tests/cloudflare-staging-owner-bootstrap.test.js` 邊界測試（8/11 拒絕、12 可生成和驗證、257 拒絕），同步更新 `docs/Cloudflare-D1-staging-初始業主建立.md`。不改 schema、Cloudflare prod/staging D1 綁定、Workflow Secrets 或 SQL 空庫防護。
- PR #14、#15 已取得授權並已合併；staging D1 Schema Run #40172089719 已驗收，但**staging 初始 Owner 尚未被遠端建立，也未執行一次性 Bootstrap Workflow**；任何 PR 待最新 Hosted CI / 正式 Codex Review 與使用者明確 Merge 授權後才可合併。不能將這次程式修改視為密碼已經設定或資料庫已經初始化。

## 2026-10-25｜RB-028 Cloudflare 登入服務內部階段（開發中、不可對外）
- 已核對 GitHub：PR #14/#15/#16 均 MERGED；staging D1 Owner Bootstrap workflow_dispatch Run #40188578478 經實際日誌證實 `STAGING_OWNER_PREFLIGHT_PASS`、`WRITE_SQL_PASS`、`VERIFY_PASS`，遠端 STAGING_DB 有一位 active Owner、無 Session；Production D1 沒有執行 migration。
- 分支 `feat/cloudflare-d1-login-security-20261025` 新增 `cloudflare/login-service.mjs`：D1 單語句原子 `INSERT ... SELECT COUNT` 限流（per-user 8/per-source 32、15 分鐘）、PBKDF2 600k dummy KDF 以減少 username 枚舉時差、登入失敗/成功 Audit、成功 Session SHA-256 + CSRF + 8 小時 Secure Host-only Cookie，D1 batch 同時寫 Session/成功 Audit/嘗試標記且 guard 帳號活動/密碼雜湊變動。登出需要 HTTPS Origin + CSRF + 有效 Session，再 batch 撤銷 Session 與 Audit。來源 HMAC digest 只讀 CF-Connecting-IP，拒絕 X-Forwarded-For、缺 Pepper。
- 新增 `tests/cloudflare-d1-login-security.test.js` 使用 Node SQLite v3 執行實際 SQL 模擬 D1，測正確/錯誤帳密、停權/不存在、SQL 限流、密碼更換的 race、D1 batch rollback、CSRF/跨來源與已停用公開 API；另有部署阻擋文件。
- **尚未接上 Worker 公開路由**，本 PR 沒有任何遠端 D1 寫入、Cloudflare Secret 變更、Migration 或正式登入上線。Cloudflare Workers Free 的 CPU 10ms 對 PBKDF2 600k 未在真機驗證，Preview 網址公開且共用 staging DB，所以嚴禁公開接收真實 Owner 密碼。下一輪需先實測/隔離，不能把 CI PASS 當成可正式登入。Hosted 最新 HEAD CI、Cloudflare Preview、正式 Codex Review 和未授權不得 Merge 規範繼續適用。

## 2026-10-25｜PR #17 Codex P2：索引/清理修正（最新 HEAD 待 CI 與正式重審）
- 最新正式 Codex Review 前一版 `fe43a9ad` Completed，有 1 項未解 P2：登入限流 `username COLLATE NOCASE` 與舊 BINARY 索引不匹配，`ip_hash` 缺複合索引，且登入嘗試紀錄沒有過期清理；上一輪 CI PASS 不能當成新 HEAD 驗收。
- 已新增 `cloudflare/migrations/0002_login_attempts_window_indexes.sql`，只加 `(username COLLATE NOCASE, at)`、`(ip_hash,at)`、`(at,id)` 三組索引；保留已經安裝於 staging 的 v3 `0001` 原樣，**無遠端 D1 Migration 或資料寫入**。D1 ledger 後續須走人工核准的既有庫增量流程，不可重跑只允許空庫的 `d1-staging-migration.yml`。
- `cloudflare/login-service.mjs` 提取共用 `LOGIN_RESERVATION_SQL`，新 `pruneExpiredLoginAttempts()` 以 7 天保留/每批最多 500 筆之 SQL 清理（不刪 Audit）。**尚未設立 Cron、未對遠端 staging/prod 自動清理**；待 staging 0002 套用、真機驗證與後續安全部署批准。
- 新 `tests/cloudflare-d1-login-indexes.test.js` 讀 D1 0001+0002，在 Node SQLite 以 `EXPLAIN QUERY PLAN` 驗證兩條 15 分鐘限流子查詢和清理均有對應索引，測既有 Owner 不變、分批刪除舊登入嘗試不影響 Session/Audit、批次上限。須等最新 Head Hosted Ubuntu/Windows Node22/24 CI、Cloudflare Preview、正式 Codex Review，再修 Findings；使用者尚未授權合併。

## 2026-10-25｜D1 staging 0002 安全增量部署（PR 開發中）
- 最新 Hosted GitHub PR #17 已 merged，僅 `cloudflare/migrations/0002_login_attempts_window_indexes.sql` 合併，**沒有套用 remote staging/prod**。Run #40188578478 建立一位 active staging Owner 且驗收 PASS，切勿重跑原先空庫專用 `d1-staging-migration.yml`。
- 新分支 `feat/d1-staging-0002-incremental-20261025`：新增 `tools/cloudflare-staging-0002.mjs`，對帳戶/正式與 staging D1 ID、兩檔 Migration 清單、0002 只含三項 CREATE INDEX、遠端 ledger 必須只有 0001、staging v3 完整表集合、恰一 active Owner、零 FK 錯、0002 未套用作嚴格 preflight；若 Apply，postflight 檢查 ledger 正確新增 0002、索引 DDL 一致及 Owner/Schema 前後未改動。
- GitHub Workflow `.github/workflows/d1-staging-incremental-0002.yml` `workflow_dispatch` only、main + 精確輸入、Environment `d1-staging`、與舊 staging schema migration 共用 concurrency group、Wrangler 4.152.0 固定、機密不傳入 npm install。預設動作 `CHECK_STAGING_0002` 只讀；`APPLY_STAGING_0002` 需獨立授權與人工觸發。
- 新 `tests/cloudflare-staging-0002-migration.test.js` 以 D1 0001 模擬已建立 Owner／ledger，回歸部分套用、錯庫、owner 缺失、遷移污染、postflight 確認。紀錄於 `docs/Cloudflare-D1-staging-0002-安全增量遷移.md`。
- 此 PR 不能聲稱已對 D1 做任何操作。正式登入仍關閉，Workers 真機 PBKDF2 600k CPU/受保護 staging 還未完成。須 Hosted CI、Preview、正式 Codex Review 完成，使用者授權才 Merge。

## 2026-10-25｜PR #19 Codex P1/P2 修正與實際 workerd HTTP 回歸（持續審查）
- Hosted PR #19 原 HEAD `1f1b49d00053ea53e6eb8258d7fc678c404f176f` 正式 Codex Review Completed 有 **P1 1 項、P2 1 項**：P1 workerd 接受零內容 POST 時仍可能有 `request.body` stream，原本會誤回 400；P2 Wrangler `dev --local` 會自動載入 source checkout 的 `.env`/`.dev.vars`，原 ENV allowlist 不足以隔離 Secrets。
- 修正 P1：`cloudflare/pbkdf2-local-probe-worker.mjs` 將真實零位元組 Content-Length: 0 的可讀串流與非空請求區分，只檢查第一個 stream chunk 是否立即 done；Content-Length 非 0／不明串流／Authorization／傳輸編碼等一律 fail-closed。新增直接 Request 零內容 stream／偽裝非空內容測試。
- 修正 P2：`tools/pbkdf2-workerd-sandbox.mjs` 建立權限限制的私有隨機 tmp 專案，只將 review 過的 `auth-core`、probe、probe Worker 與無遠端 bindings 的 config 複製入；Wrangler 的 cwd/config/HOME/TMPDIR/XDG_CONFIG_HOME 都在暫存目錄；限制環境變數正向白名單且關閉 dotenv。回歸以 `.env`、`.dev.vars` canary 驗證 Secret 不會複製進沙箱。
- `tools/run-pbkdf2-local-workerd.mjs --smoke` 新增真實 loopback HTTP 傳輸測試（POST 零內容應回 200、帶內容或 Authorization 應回 400），單組合成 KDF。GitHub `.github/workflows/verify.yml` 增加 Ubuntu 24 的 `pbkdf2-workerd-http-smoke`，已在本輪早期 Run #40207616103 看到此專用 Job SUCCESS；**後續仍須以最終 HEAD 重新核對全部 CI**。
- 以上皆為本機 synthetic workerd wall-clock，**不是 Cloudflare Hosted CPU 毫秒測試**。不讀真實 Owner Secret、不連 D1、不開放 /api/login。需依最新 SHA 正式 Codex 複審、修 Findings、未授權不 Merge。

## PR #20｜2026-10-26 Codex P2 Hosted performance.now 凍結問題修正（待複審）
- 原 HEAD `e99940821819ea2a6b2be27fa9672894a9ff0383` 的正式 Codex Review Completed，1 項 P2、Review Thread `PRRT_kwDOVUuF1c6wCyy9`：Hosted `performance.now()` 在無 I/O 時可能不前進，舊 `wall_ms` 可能誤報 0；Node 本機時鐘測試無法證明真實 Hosted wall-time。
- 已更新 `cloudflare/pbkdf2-hosted-synthetic.mjs` 移除 clock 參數／`performance.now` 差值；`cloudflare/pbkdf2-hosted-access-worker.mjs` 的回應和自訂 log 不再含任何 CPU/Wall 計時欄位；保留 `probe_id` 及操作，用於比對 Cloudflare 平台 invocation logs 的 `$workers.cpuTimeMs`、`$workers.wallTimeMs`、`$workers.outcome`。
- `tests/cloudflare-pbkdf2-hosted-access.test.js` 新增凍結 `performance.now()` 為 0 的回歸，逐一驗證 hash／verify-correct／verify-wrong，應無任何偽計時欄位。
- 此修正不表示已取得 Hosted CPU 實測，不允許自動部署遠端 Worker、變更 D1 或開啟登入。最新 HEAD Hosted CI、正式 Codex Review 和 Thread Resolve 均待核對；未授權不 Merge。

## 2026-10-26｜PR #21 初輪 Codex P2 × 2 修正（最新 HEAD 複審待辦）
- PR #21 原 HEAD `ef0e833d98b644a28088ea8349108abfbd7732f8` 正式 Codex Review Completed，但 2 項 P2、未解 Review Thread：`PRRT_kwDOVUuF1c6wC--v` 守衛只靠文字正規式、可能 `if(false && guard)` 停用仍 PASS；`PRRT_kwDOVUuF1c6wC--0` GitHub Workflow 委派 `bash tools/deploy-probe.sh` 時只看 YAML 可能漏報。
- 已新增 `tools/cloudflare-hosted-probe-approved-sha256.mjs`，鎖定兩支 Hosted probe Source、五個 GitHub Workflows、現有 `tools/` 已審核委派可執行入口與 `package.json` 的完整位元組 SHA-256。靜態 preflight 先驗證完整內容，再檢查配置與執行防護；未知 Workflow、未知 `tools/` 執行檔、`.github/actions` local Action 皆 fail-closed。編修經白名單批准的可執行檔必須由獨立 Code Review 檢查差異並更新 checksum，不能自動重算放行。
- `tests/cloudflare-hosted-probe-preflight.test.js` fixture 擴充：保留原始 regex 字串的兩種 `false &&` 守衛繞過、委派部署 YAML/new script、改既存 Workflow、改既存委派腳本、新 Composite Action，全部預期拒絕。CI 須以最終 HEAD Ubuntu/Windows Node22/24 + workerd smoke 成功核對。
- 沒有更動正式 Worker、Cloudflare Access、遠端 D1、登入 API 或真正 Hosted CPU 探針；靜態 PASS 不等於 live Access 驗證。原 Review Threads 待修正回覆、正式 Codex 複審及確認後才能 Resolve。未經使用者授權不可 Merge。

## 2026-10-26｜PR #21 第二輪 Codex P2：傳遞相依閉包修正

- 最新正式 Codex Review 對 HEAD `1457286bee211c574e2605ae8bdc9c1622792685` Completed，新增 1 項 P2，Review Finding `4373190686`、Thread `PRRT_kwDOVUuF1c6wG2RM`：`tools/cloudflare-staging-owner.mjs` import 的 `cloudflare/auth-core.mjs`、以及 `npm run check` 直接執行的 `tests/*.test.js` 未納 SHA-256，僅篡改傳遞模組仍會 PASS。
- 已於 PR #21 原分支擴大 `APPROVED_TRANSITIVE_DEPENDENCIES_SHA256`，鎖定 `cloudflare/`、`db/`、`public/`、`src/`、`tests/`、`vercel-demo/` 全部當前原始碼/資產與根目錄執行／Wrangler 設定；原 Worker Source、五個 Workflow、`tools/` 和 package.json 繼續釘選。資料夾與根目錄執行檔均封閉清單；不只 regex、也非只鎖最上層入口。
- `tests/cloudflare-hosted-probe-preflight.test.js` 新增篡改 `auth-core.mjs`、其他傳遞載入模組、現存測試檔／SQL／前端程式、以及新增來源檔與新測試入口的 fail-closed fixture。檢查器先發現 digest 變更時可回傳 `E_UNREVIEWED_TRANSITIVE_DEPENDENCY`，故同步調整舊測試對拒絕錯誤碼的預期，惡意內容仍須被拒。
- 以上屬**程式碼與靜態 CI**，並非 Cloudflare 遠端 Hosted CPU 實測。最新 HEAD Hosted CI／Codex 複審和 P2 Thread Resolve 均要再次核實。未經使用者明確授權不得 Merge、Cloudflare 部署、Access 變更或操作 D1。

## 2026-10-26｜PR #21 第三輪 Codex P2：根目錄 .npmrc 注入缺口

- 正式 Codex Review 已對舊 HEAD `a6e00bff0f47572ab1835577d8838637606473e1` Completed；新 P2 Finding `4373339968`、Thread `PRRT_kwDOVUuF1c6wHNCT`：未審核的根目錄 `.npmrc` 會被 npm/npx 讀取，`node-options=--import=...` 可注入額外執行程式，但原本僅按副檔名篩選的 root 閉包會漏過。
- 本輪在 `tools/cloudflare-hosted-probe-preflight.mjs` 對根目錄任何 `.npmrc`（含空檔案）明確 fail-closed（`E_UNREVIEWED_NPM_CONFIG`）；`tests/cloudflare-hosted-probe-preflight.test.js` 加入只建立該檔的 `node-options`、`script-shell` 與空檔負向 fixture，沒有執行 payload；更新人工審核的該測試檔 SHA-256 指紋，其餘 approved digest 不變。
- 此修正只能驗證 PR checkout 的靜態檔案，**不會認證 runner 主機/npm 全域設定或遠端 Access**；必須依最新 HEAD 確認五個 Hosted CI Jobs 與正式 Codex 複審，並處理 Review Thread。未經使用者授權不得 Merge、Cloudflare 部署、Access 變更、D1 寫入或公開登入。

## 2026-10-26｜PR #21 第四輪 Codex P2：Windows .npmrc 大小寫變體

- 最新正式 Codex Review 已對 HEAD `032eee62d3f241a6c2a4525766f80a5e85887e8f` Completed；新增 P2 Finding `4376481803`、Thread `PRRT_kwDOVUuF1c6wOxWz`：根目錄 `.NPMRC`／`.npmRc` 在 Windows 不區分大小寫檔案系統中可被 npm 當作 `.npmrc` 讀取，但原本 `includes('.npmrc')` 會忽略，導致離線 preflight PASS。
- 已改為 `fs.readdirSync(root).some(name=>name.toLowerCase()==='.npmrc')`，所有大小寫變體與空白變體均 fail-closed；在原本 `.npmrc` 的三項 regression 外另加入 `.NPMRC`、`.npmRc`、`.nPmRc` 測試，僅建立 fixture，不執行可能注入的設定內容。更新唯一有變更的測試檔 SHA-256 白名單，不自動重新信任其他原始碼。
- 此為靜態程式與回歸測試，不是 Cloudflare Access 遠端驗證、Hosted CPU 測試或部署授權；須依新 HEAD 驗證 Hosted CI 五項與正式 Codex 複審、在 Thread 回覆。仍不允許未經使用者授權 Merge、部署 Cloudflare 或操作 D1。

## 2026-10-26｜PR #21 第五輪 Codex P2：在首次 npm/npx 執行之前安全預檢

- 最新正式 Codex Review 對 HEAD `d91a935f5b98c66599b988aab369268674ac9e59` Completed，新增 P2 Finding `4379430230`、Thread `PRRT_kwDOVUuF1c6wV0jz`：Verify workflow 在 `npm run check` 後才執行靜態 preflight；未審核 `.npmrc` 可在 npm 先執行惡意程式後自行刪除，造成其後掃描 PASS，安全檢查時序無效。
- 本輪將離線安全 preflight 移到 Verify Node22/24 Windows/Ubuntu test 的 `npm run check` 之前，也在 Verify 的 local workerd smoke Job 與四個 `workflow_dispatch` 專用 Workflows（D1 staging migration、staging owner bootstrap、incremental 0002、PBKDF2 local workerd）的 Node setup 之後、任何 npm/npx 或委派工具之前加入獨立 `node tools/cloudflare-hosted-probe-preflight.mjs` 步驟。
- 擴充測試，逐 Job 驗證實際 workflow 步驟順序與獨立 Node preflight（共六個 npm/npx Jobs），另有交換 npm/preflight 順序後必須失敗的負向 fixture；未執行注入 payload，也不執行任何遠端 API。人工同步更新五個 Workflow 與單一測試檔 SHA-256 allowlist，其他指紋不變。
- 需於新 HEAD 核對 Hosted CI、正式 Codex 複審並回覆 Finding；仍禁止未獲用戶授權的 Merge、Cloudflare 部署、Access/D1 更動或 Hosted CPU 開啟。此靜態保護並不等於遠端 Access 驗證。

## 2026-10-26｜PR #21 Codex 補充：具名 run 與 Windows CRLF

- 上輪正式 Codex Review 對過程 HEAD `1a000f677f4241c371882a2c8d7a841c905d8ac6` 完成，新增兩個 P2 Findings `437986...`（依新 Threads 的實際 ID）指出 Workflow 順序測試：`run: npm ...` 解析遺漏，以及 Windows CRLF 與測試內固定 LF 不一致。
- 已在後續 Commit 將 `run: npm/npx` 具名步驟也納入掃描，使 5 個 Workflow 共 6 個 Jobs 確實統計；本輪於 `assertOrder` 入口與 verify fixture 均正規化 CRLF→LF，增加每支 Workflow CRLF 模擬與顛倒步驟後仍拒絕的 CRLF 負向回歸。同步手工更新新增測試的 SHA-256，其餘 approved workflow hashes 不變。
- 尚需核對最終 HEAD Hosted CI 與正式 Codex Review。未 Merge，不啟動遠端 Cloudflare、Access 或 D1。

## 2026-10-27｜PR #21 已合併、RB-034 私人證據表單離線稽核

- **主線已驗證**：PR #21 Squash Merge `85f055e745931b280818b9fdad0c1cb9b4ea1833`，合併後 push CI Run #40375126939 completed/success 5/5。安全 Workflow 首次 npm/npx 前執行固定 Node preflight；正式 Codex Review（最後 PR HEAD `7da292aa56`）無新重大問題、八個歷史 Threads 已 Resolve。
- **本輪 RB-034 開發內容**：`tools/hosted-access-evidence-audit.mjs` 離線查核私人 JSON 結構／指定獨立 Worker／十二條 Access/URL/Policy 人工勾選條件、48h 時效；新增無真實資訊的樣板與負向回歸測試。工具不連 Cloudflare、不讀 Token、不部署、不印私有值，完成表單時仍固定 `live_cloudflare_access_verified:false` 和 `deployment_authorized:false`。證據應放 Git Repo 外，不能寫入 Public Repo。
- **SHA-256 管控**：新 tools 程式與新 tests 檔案須由人核對並加入既有固定 SHA-256 清單；其他已審核 digest 不變。PR 最新 CI/正式 Codex Review 未完成前不可報為已驗收或 Merge。
- **後續**：具權限管理員須獨立在 Cloudflare 後台查核 Worker-level Access All traffic、host/path 優先級、Bypass、Version/Preview/Deployment URLs，將證據保留私下；使用者另行授權前不部署 dedicated Worker、也不操作遠端 Access/D1/Hosted CPU。

## 2026-10-27｜RB-034 Windows CI 跨磁碟來源路徑誤拒

- 初版 PR #22 HEAD `2e100e8875f40d808ab67b70b96097d83962d2df` Ubuntu22/24、workerd smoke PASS，但 Windows Node24 Run #40376870321 在 CLI 私有暫存檔測試中失敗，因 Runner checkout 在 D:，`os.tmpdir()` 可能位於 C:。Windows `path.relative(D:, C:)` 返回絕對目標路徑，不是以 `..` 開頭，原程式誤把非 Repo 檔案當成 Repo 內部。
- 對字串路徑與 realpath 雙重查核都改由 `isOutsideRepository()` 統一判斷；跨磁碟時 `path.isAbsolute(relative)` 視為外部，子路徑仍拒絕。新增 win32 跨磁碟、Repo 內、相鄰目錄、同前綴目錄及 Repo 根路徑的負向/正向回歸。同步人工更新**僅兩個變更檔**的 SHA-256 白名單。
- 必須按新 HEAD 核對 Windows/Ubuntu Node22/24 Hosted CI 與正式 Codex Review；仍無遠端部署或 Access/D1 操作。

## 2026-10-27｜PR #22 主線合併與 RB-035 離線 CPU 平台日誌摘要

- PR #22 已成功 Squash Merge 至 main：`324677783fc1fedb90023c4f0529c36236fb55c0`，main push CI #40380907839 completed/success 5/5。原 PR Codex Review 對 `2b65112288` 無新重大問題、Windows 跨磁碟 P2 Thread 1/1 Resolved。RB-034 **MERGED_CODE_ONLY**，不等於 live Access 已查核。
- Cloudflare 官方 2026-10-12 文檔：Workers Logs 的 invocation 事件提供平台 `$workers.cpuTimeMs`、`$workers.wallTimeMs` 與 `outcome`；Workers Free HTTP CPU 10 ms，Wall time 不應取代 CPU time，Worker 自行使用 `performance.now()` 也不是 Cloudflare 平台 CPU。真正驗收需取得管理員私下保存、去識別化後的**平台觀測來源**並完成來源覆核。
- RB-035 擬新增 `tools/hosted-cpu-log-offline-audit.mjs`：輸入 Git Repo 外的 JSON、只允許目標專用 Worker／固定 Workers invocation logs manually redacted source／三種操作 (hash, verify_correct, verify_wrong) 的 `cpuTimeMs`、`wallTimeMs`、`outcome`。逐操作輸出樣本數、CPU median/p95/max、Wall max、非 ok 數、Free 10ms 參考線到達數。任何樣本不足、異常或接近上限都不得視為風險已清除；就算全部樣本低於 10 ms 也不能宣稱性能驗收、Access 保護或遠端部署可行。
- 不連 Cloudflare、不讀 Token、不讀取 request URLs/IP/headers/IDs，未知資料鍵直接拒絕以避免私人資料誤入；輸出永遠固定 `platform_log_provenance_verified:false`、`remote_cpu_independently_verified:false`、`live_cloudflare_access_verified:false` 與 `deployment_authorized:false`。
- 應同步人工將新工具／測試檔的 SHA-256 加入封閉白名單，新增 CLI / schema / timestamp / 失敗 outcome / Free 10 ms / wall-vs-CPU 反例回歸。後續 Hosted CI 與正式 Codex Review 以最新 HEAD 為準。沒有進行真實 Cloudflare 部署、Access/D1 修改或 Hosted CPU 測試。

## 2026-10-27｜PR #23 已合併，RB-036 Cloudflare Login 來源 IP 正規化

- Hosted 主線確認：PR #23 Squash Commit `98e88811658bfd2d702fd3dee95a0522c1a6c8b2`，push CI #40421482417 **completed/success 5/5**，前次 Codex 無 P1/P2。RB-035 只是離線 CPU 紀錄摘要工具，仍無真正 Hosted CPU 實測。
- 內部 `cloudflare/login-service.mjs` 原版 `sourceIpDigest` 將 `CF-Connecting-IP` 小寫後 HMAC；不同 IPv6 零展開/壓縮文字為同一來源卻可能產生不同 digest，令 `login_attempts.ip_hash` 限流計數拆分。IPv4 正規式原本也沒檢查 octet 最大 255，非法字面可通過。
- RB-036 新增 Worker-safe `cloudflare/client-ip.mjs`，限制合法的四段十進位 IPv4（拒絕前導 0、超過 255、hex/octal 變體），使用 WHATWG URL IPv6 標準正規化，IPv4-mapped IPv6 與 IPv4 共用 `4:` HMAC 輸入，普通 IPv6 用 `6:` 區分。拒絕逗號列表、空白、方括號、IPv6 zone id、port、奇怪 mixed dotted；不信任 `X-Forwarded-For`。新測試校驗 HMAC 相等／差異與公開 Worker Login 永遠 503，既有登入交易邏輯不改。
- 僅更新實際新增/變更的已審查 source/test SHA-256，保持全 Repo fail-closed 白名單。此工作不驗證 `CF-Connecting-IP` 在 Cloudflare edge 是否可信、無遠端部署／Access/D1 寫入／真實登入開啟。正式驗收仍須最新 PR HEAD CI、Codex Review 與使用者合併授權。

## 2026-10-24｜Windows 業主密碼復原 BAT 操作引導（新 PR）
- 業主實機執行 `node tools/reset-owner-password.js` 停在輸入 `RESET owner` 提示，又出現 Node.js SQLite ExperimentalWarning；希望降低非資訊背景使用者的操作困難。
- 新增根目錄「重設業主密碼.bat」，檢查 Node.js 版本、原有資料庫與 `.installed`、工作目錄，以 UTF-8 顯示中文步驟，呼叫 CLI `--guided`，改成輸入數字 1 確認；無論成功失敗都 pause 留下畫面。僅針對 ExperimentalWarning 停用警告，其他錯誤照常顯示。
- CLI 原本互動式 `RESET owner` 保留，`--guided` 只改確認方式，不繞過 TTY、schema / owner 驗證、完整備份、CAS 並行保護、Session 撤銷與稽核。正式 Windows 實機操作仍需額外驗收。
- 仍須 Hosted CI 及 Codex Review，未獲 Merge 指示不得合併。

- 2026-10-24 Codex P2：舊 BAT `cd /d "%~dp0"` 在 UNC／切換失敗時可能繼續從舊工作目錄執行錯誤專案。已改以 `pushd` 並檢查失敗立即中止、所有成功／失敗路徑 `popd`；回歸測試驗證順序與配對。需再跑 CI／正式複審。

## 2026-10-27｜PR #7 回補主線安全預檢相容性

- 最新 main 已確認 PR #24 Squash `832165a00430558c09869ebbfb876358a5c1f1ef`，合併後 Verify #40435777549 5/5 PASS；公開雲端 Login 仍禁用。
- PR #7 原 HEAD `1749544ecf7f15c61a3313c7f9719c476e4be2e5` 對應正式 Codex Review 無重大問題、舊 CI #40077146458 success，但與新 main 衝突。採用兩個父 Commits 的 Merge Commit（第一父 PR7 HEAD、第二父 main），避免 force-push 或重置舊 Commits。
- PR7 原先新增 `重設業主密碼.bat`、`tests/owner-recovery-launcher.test.js`、更新 `tools/reset-owner-password.js`：和最新 main 的 tool 原始基底逐位相同，故可直接帶入修正後工具。保留並追加原 PR7 README/記憶，不以舊版覆寫新主線文件。
- 主線目前安全預檢封閉列表要求所有 `tools/`、`tests/`、根目錄 BAT 由人工審核並 SHA-256 綁定；本輪必須只更新上述三項 digest，其餘保持不變。新 HEAD 的 Hosted CI 和正式 Codex Review 完成前不可認定合併適格；Windows 實機驗收仍未完成。
## 2026-10-24｜菜品封存／配方食材移除（新 PR）
- 使用者回報「菜品與售價、食材配方只能新增修改，無法刪過時品項」。採 owner-only `dish.active`（0 封存／1 恢復）與 owner-only `recipe.delete`（只刪 dish_ingredients 連結），避免硬刪菜品造成配方連鎖消失及價值歷史混淆。
- 封存菜品不列入 costs/recipe 選單與預設菜品列表，仍可檢視封存項與恢復；不影響庫存或歷史價格。配方移除立刻影響成本試算，稽核 detail 記錄刪除前數量／食材。驗證重複／無效操作、非 owner 拒絕、交易與備份 fingerprint；Vercel Mock 同步模擬，正式環境不改 DB Schema。最新 CI／Codex Review 與 Merge 狀態須個別驗證。

## 2026-10-27｜PR #9 既有菜品／配方功能回補主線

- main 先前確認 PR #7 Squash `d307bc38967f05446dd79b3b093a2085d669a364`，push CI #40464034678 完成 5/5 PASS，RB-018 仍有正式 Windows 業主現場驗收。
- PR #9 原有 HEAD `acda039c612760b80d43a0de20789bd508e8db21` 已通過舊版 Codex Review 與舊 CI，但因 main 多次擴充造成衝突。採用原 Head 與最新 main 雙親 Merge Commit，不 reset、不 force push、不失去先前記憶。以新 main 為檔案基底只回補菜品封存/恢復、配方逐項移除、正式和 Demo UI、報表篩選、測試；保留 main 的多品項叫貨、登入安全、來源稽核、Cloudflare 限制。
- 既存 SHA-256 fail-closed preflight 涵蓋所有新的/修改過的 src/public/demo/tests；人工逐項核對目標 source 後才更新 9 筆允許雜湊，不變動 Worker 探針、部署流程、Access、D1。
- 本次以最新 HEAD 的 Hosted CI 及正式 Codex Review 為權威；舊的 Codex PASS 不等於整合後 PR PASS；PR 維持 Draft、未授權 Merge。

## 2026-10-27｜主線狀態結算與後續交接

## 2026-10-27｜Current authoritative handoff

- 最新已驗證 `main` HEAD：`6e474b187843179dc2af15836f55675210eca3a4`（PR #9 Squash）。PR #7 `d307bc38967f05446dd79b3b093a2085d669a364`、PR #9 均已 Merge；main push CI 分別 #40464034678、#40484482579 **completed/success 5/5 PASS**；兩者最新整合 HEAD 的 Codex Code Review **Completed／無重大問題**。
- GitHub REST `pulls?state=open` 查詢 **0 個 Open PR**；歷史 PR #1、#7–#10、#12–#24 均已合併。`backlog.md` 已分出 MERGED_CODE_ONLY、PARTIAL_CODE、DONE_STAGING、PLANNED 與仍需真人/Hosted 驗證項目，不再把已合併 PR 描述成等待 Merge。
- 下一個可在離線開發環境先行的重點：改善跨角色／跨店驗收、Windows 隔離還原演練 SOP（RB-003/RB-010/RB-011），並定義真正可驗證的 Hosted CPU/Access 先決條件（RB-027/RB-029/RB-032）；任何實站權限設定、Probe 部署、遠端 D1 migration 必須獲使用者明確授權。
- Production Workers Login **仍為 503**；production D1 未 migration、Cloudflare Access/真實 Hosted CPU/登入來源信任尚未實測。Staging `0002` 已經 PR #18 的 Run #40204026605 套用，與 production 不可混淆。
- 此為專案記憶/狀態修正 PR，只更新文件，不改執行程式、測試、密碼、營運資料、Cloudflare/D1 或已通過的安全 allowlist。新的文件 PR 須走 Hosted CI／Codex Review；未經使用者明確授權不可 Merge。


## 2026-10-27｜RB-003 RBAC 跨店／跨角色矩陣開發交接

- 已核對 Hosted main `4a0d6d03c159b14b5f292e22e106c53fd73f6c45`；PR #25 Closed/Merged，合併後 CI #40491933689 5/5 PASS，正式 Codex Review 完成且沒有重大問題。
- 本輪新測試用獨立臨時 SQLite（`openDb`），同時覆蓋 owner、A/B 兩店主管、A 店兩名員工與 B 店員工；讀取 8 類個人資料、7 類門市資料，越權寫入要回 403 且資料 fingerprint、audit 與庫存不變；另測批次叫貨與正式 HTTP Session 的新增門市、降權及停用撤銷。
- 新測試檔案依完整實際位元組 SHA-256 `7580293896754e7d52c41f0e6f62b0774396c56b8cc32d6a7a363900e965cdd4` 明確加入 `tools/cloudflare-hosted-probe-approved-sha256.mjs` 白名單，其他 entries 維持原值；無 Schema/Workers/D1/Access/正式部署變更。
- 此為原始碼＋回歸測試提案，並非真人門市實際授權/UAT 完成。新 HEAD Hosted CI/正式 Codex Review 結果須重新查證，若有 P1/P2 先修正再複審；未獲指示不得 Merge。

### RB-003 Codex 首輪 P2 修正（2026-10-27）

- 正式 Codex Review 針對 HEAD `0fad7ffe2cbb0ef80edb5bcd39158391ccfc5e8d` 提出兩項 P2 測試缺口（不是既證實的業務越權漏洞）：(1) 降權後僅測舊 Session 撤銷，沒有檢查重新登入 Staff 權限；(2) Staff 對進價／庫存估值／成本明細拒讀未形成直接測試。
- 已補充 `/api/me` 降權角色 assert、降權前 Manager 可成功而降權後 Staff 必須 403 的後端命令對照；另新增 `ingredient_prices`、`inventory_values`、`dish_cost_lines` 及 `dish_ingredients` 等 DB/HTTP 真 Cookie 的 Staff 403 覆蓋。新測試 exact SHA-256 `7580293896754e7d52c41f0e6f62b0774396c56b8cc32d6a7a363900e965cdd4`；更新 manifest，其他程式未變。
- 須以本次修正後最新 HEAD 重跑 Windows/Ubuntu Hosted CI 及正式 Codex Review；未取得完成證據不得標記 P2 解決或 Merge。

## 2026-10-27｜RB-010／RB-011 隔離備份還原演練工具

- 本輪基底 `main` `1eb9fa7930c49c4dcecc90b8c4ca683d3859a0b8`；PR #26 RB-003 已 Squash Merge；main push Verify #40505949563 全 5/5 PASS，Workers Build Success。舊 `.codex` Current Focus 已更新。
- `tools/restore-drill.js` 僅對既有備份做唯讀校驗，以獨立、受 ACL 保護的系統暫存目錄建立一次性副本，驗證 SHA-256 位元組一致、SQLite v3 Schema/quick_check/FK、業務 fingerprint 和有效業主/門市資料；最後刪除副本。不得覆寫營運 DB，不得自動重建 DB。
- `備份還原演練.bat` 為 Windows 中文提示雙擊啟動器，使用 `pushd`/Node 22.13+ 檢查；`tests/restore-drill.test.js` 測試正式庫備份後異動仍不受演練影響、預設選最新、指定備份名稱校驗、壞備份與遺失 DB fail-closed；新可執行項目確切 SHA-256 均列入封閉式安全 manifest。
- **驗證範圍限制**：僅一次性隔離副本的可讀性與結構安全，未進行真正的 Windows 業主機部署、異機啟動登入、跨磁碟/異地備份、實際還原寫入、RTO/RPO、人工簽收。不得把工具 PASS 寫成完整災難復原完成。
- 最新 HEAD Hosted CI 和正式 Codex Review 必須完成，若 P1/P2 須修正/再審。使用者未另行授權不可 Merge。

### 2026-10-27｜PR #27 Codex P2：來源備份零寫入修正

- 首輪正式 Codex Review 對 HEAD `4212a881583474ce71cc6b4ede8313e3dfc30f35` 發現 2 項 P2：(1) `backup-manager.list` 原本會透過 `protect` 修改未選取備份/目錄 ACL；(2) 對原始 WAL SQLite 使用 `verifySnapshot` 即使 readOnly 仍可能產生 -wal/-shm 暫存檔，並且在來源 descriptor 身分檢查前已開啟來源路徑。
- 修正為 `backupsReadOnly` 使用 readdir/lstat 列舉、拒絕非一般檔/符號連結，不調整原始備份任何權限；複製時由已固定、驗證身分的來源 FD 一次取得原始位元組 SHA-256，僅對受保護的隔離副本使用 SQLite 完整性與 fingerprint 校驗。新增原始檔/資料夾 mode 不變、WAL sidecar 不產生、symlink fail-closed 回歸。
- 新工具／測試精確 SHA-256 分別為 `8ebd3d933287d7bcd0994f6095f02f01ba2ee121dcbd52c167d792d1ef920b14`／`13cf3b47ab6e4eda3e6d139973bba2d74754ec4b4a34396d97d4b56c11445efb`，更新安全白名單後需新 HEAD Windows/Ubuntu Hosted CI 與正式 Codex Review 複審，舊 P2 在核對後方可 Resolve；未授權不可合併。

## 2026-10-28｜RB-011 外接磁碟／異機備份驗證新工作

- 已確認 PR #27 `e6827cb7436c7b86b1808d4f0de55983138eac28` 合併後 main push #40542421530 **completed/success 5/5 PASS**；本輪起始無 Open PR。RB-010 狀態調整為 `MERGED_CODE_ONLY`，非業主現場 UAT 通過。
- `tools/offsite-backup-verify.js`：外接檔案完整路徑 + 來源主機獨立留存 SHA-256，來源一般檔和開啟 FD 身分檢查，在受 ACL 保護的一次性 temp 僅執行 SQLite 完整性、Schema/FK/fingerprint 與有效業主摘要，清理副本。**不要求原電腦 data/ 存在**，不修改備份 ACL，不在原備份位置產生 SQLite WAL/SHM。
- `異機備份驗證.bat`：Node 22.13+ 版本檢查，使用 Node readline 互動輸入外部來源路徑／雜湊，避免在 CMD 插入使用者輸入；沒有真的還原啟動服務。
- `tests/offsite-backup-verify.test.js`：驗證無原 data 仍能處理、來源位元組與 mode 不變、錯誤 hash／損毀檔拒絕、WAL sidecar 不出現在來源，以及 Windows 啟動器靜態檢查。
- 須更新 3 個執行檔 exact bytes SHA-256 安全 allowlist；Hosted CI/Codex 正式複審、P1/P2 修正與合併授權尚待完成。正式 Windows 實機/異機真正恢復、加密異地備份、RTO/RPO 與業主簽收必須另行安排。

### RB-011 PR #28 首輪 Codex P2：互動 EOF 不得回傳成功

- 正式 Codex Review 在 `6b51e887dce9b612c5951fd640c1977362f4ffcf` 指出 1 個 P2：Node readline/promises 互動中 stdin 提前 EOF 時 pending `question()` 不一定 reject，行程可能在尚未驗證前以退出碼 0 結束，Windows BAT 因而誤顯示成功。
- 修正為 `requiredAnswer` 監聽 readline 的 close、未填完整即以 `E_INPUT` reject；CLI main 先預設 `process.exitCode=1`，只有完成 `verifyOffsiteCopy` 並輸出 PASS 才改成 0。新增空輸入與只輸入第一行就 EOF 的實際 child_process 測試，必須非零退出且不得印 PASS。
- 新 SHA-256 CLI `4a07a66aa3ccc06bcb1f12fe1971c71a086a0e91a83394f9c3248efb291358ef`、test `8acce74ffcdf384def6752e09e0a183c3240044b872b271a618e4d83c50ea3d2`；已更新封閉 manifest。需新 HEAD Hosted CI 及正式 Codex 複審，再確認舊 P2 才可 Resolve／Merge。

## 2026-10-28｜PR #28 已合併；RB-011-SMOKE 乾淨隔離復原後 HTTP 服務回歸

- PR #28 合併到 Hosted `main` `0e8c80f8364b6b268c6ec39874a7b0cfebdbcf71`；Verify Run #40603773240 completed/success。既有外接／異機備份唯讀工具、SHA-256 搬運一致、隔離 SQLite 驗證程式完成，**未在業主 Windows 異機真正還原啟動**。
- 本輪新增 `tests/recovered-service-smoke.test.js`：以全新虛構 SQLite建立門市、食材庫存與主管；建立正式 snapshot；來源 DB 關閉後複製備份到另一個不存在原 data 的隔離目錄。用 `openDb` 驗證已存在 DB，不可重新產生業主密碼；透過實際 `server.makeHandler` 的 loopback 隨機埠測試健康、未登入 401、原業主密碼、食材資料、概況、主管權限拒絕 403。另有毀損備份 clone 的 fail-closed 與原始 source hash 無變動測試。
- **未宣稱事項**：單一 CI runner 的不同資料夾≠Windows 第二台機器；程式未測外接真實磁碟、真正斷線/故障切換、舊 Session revocation、防護代理、現場 RTO/RPO 或人員驗收；僅測 synthetic fixture。正式還原前應先停服務、封存舊 DB/WAL/SHM、離線檢查後撤銷備份中的舊 sessions 再起服務，不能直接把歷史 session 視為仍有效。
- 新增 Node test 在 package `tests/*.test.js` 自動涵蓋，需加入新測試的精確 SHA-256 白名單，不更動正式 DB schema/Cloudflare/Auth Route。最新 HEAD Hosted CI 和正式 Codex Review 未完成前保持 Draft，不得自行 Merge。

## 2026-10-28｜RB-011-SESSION 合成還原後 Session 復活風險

- 基底 main `a35d72df79fdcb1d7ce29934f5d421ffa6ab329a`；PR #29 已合併，主線 Verify #40613800190 5/5 PASS，Cloudflare Build Success，0 Open PR（工作開始時）。
- 新 `tests/restore-session-revocation.test.js` 自建臨時虛構 SQLite，插入僅用於測試的 future valid Session，以正式備份系統 VACUUM 快照並作原始 SHA-256；第一份隔離恢復副本以真實 Node HTTP `/api/me` 觀察舊 Cookie 被接受；第二份隔離恢復副本關站離線 SQLite transaction `DELETE FROM sessions` 後啟動 Node HTTP，舊 Cookie 必須 401、既有 Owner 帳密重新登入成功、庫存仍在，原始備份 SHA/SQLite footprint 不變。
- 精確 SHA-256 `e3e2f0fdda14da45831022652d7e93ef0b96f30de33f4f6c4f48776ebba2d6c2` 已加入 fail-closed manifest。更新 SOP 停機移除 WAL/SHM 與 Session 清理/稽核步驟，並強調此非可在正式服務直接執行的一鍵還原。
- 待最新 HEAD Hosted Windows/Ubuntu CI、Cloudflare Preview/正式 Codex Review；不得宣稱實機 Windows／異地／業主驗收完成。未經指示不可 Merge。

## 2026-10-28｜RB-011-UAT 現場驗收紀錄範本（本 PR 尚待 CI／Codex）

- 基於 Hosted main `a35d72df79fdcb1d7ce29934f5d421ffa6ab329a` 建立獨立**文件**分支；不疊加 PR #30，沒有更動其 Session 合成測試、工具雜湊、SQLite Schema／API，亦未觸及 production D1/Access。
- 新增 `docs/Windows異機還原現場驗收紀錄.md`，以 G0–G7 的現場關卡、私人證據索引、時點與 RTO/RPO 可量測性、失敗拒絕及業主簽收作為未來可稽核 UAT；README 加入口。
- 工作表只可在 Repo 外私下填寫。沒有現場資料或預定義目標時不能冒稱 RTO/RPO 達標；實機、舊 Cookie 受控測試、Owner/Manager 重新登入仍是 **NOT_RUN**。關聯 Issue #31。
- PR #30 已 Squash Merge 至 main `b0e02aadc9bfc0d9707727e460cec149af070872`，但實場驗收仍未完成。PR #32 首輪 Codex 於 `e7d4fe1b94627f0f8c177ca53ddff5a201ad936e` 發現 1 項 P2：時間型 RPO 不可用最後提交與還原點的差值，應以 `T_incident - T_last_restored`；已依此修正文檔，重測 CI／正式 Codex 複審尚待完成。該 PR 未合併；兩者不混淆。

## 2026-10-28｜RB-006 跨日班第一階段（開發中／待 Hosted 驗證）

- 基底 main `40d3607789d3bc14ececd56fb6d7f1b69d6bfad9`，已確認 #30/#32 Squash Merge、主線 CI #40628721464 completed/success 5/5；Issue #31 實場驗收維持 Open。
- `src/service.js`：end_time 早於 start_time 表示次日，不支援 24 小時整班；用 UTC-like 數值比較不做時區換算；掃描前一日、當天與隔日同一員工在所有門市的班次，以半開時間區間拒絕相交（409），剛好相接允許。
- `public/app.js`：表單提供隔日語意、跨日紀錄下班欄標示「隔日」。不改 SQL Schema/UserVersion、帳號權限、Cloudflare D1。
- `tests/shifts-overnight.test.js`：隔日資料、前後相交、跨店、跨年／閏日、非法日期與權限失敗無持久變更；更新 exact SHA-256 fail-closed 測試／程式白名單。
- RB-006 其餘排班月曆、換班、假別、工時／人力需求及請假衝突仍需另行設計、測試與場域驗收。本輪程式與測試尚待新 Head Hosted CI、正式 Codex Review；未授權不得 Merge。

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

> **2026-11-10 Review handoff（Phase 4A）**：首輪 Codex Review 在 `c5cdadbae539f108ffee1dc7d76c8b74ed0af947` 找到有效 P2：Vercel Demo `showForm` 的食材新增表單 `min_stock` 原為 FormData 字串，原 PR 新增的 `normalizeCatalogCommand` 會拒絕。已修正 UI `catalogCreatePayload` 在送 API 前轉為 Number 並正規化；補合成測以真實 UI 函式處理 FormData 等價字串後送 Mock API，保留輸入錯誤拒絕行為。變更 SHA256 Pin 已更新。**尚需最新 HEAD CI/Codex Completed 與 Clean Gate；不可把上一 HEAD CI PASS 當成修正驗證。**
