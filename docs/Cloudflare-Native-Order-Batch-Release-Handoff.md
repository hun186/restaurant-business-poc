# Cloudflare Native 多品項叫貨／LINE 受控發布交接（#284）

> 此文件及 synthetic CI **不授權**正式部署、開啟 Gate、正式 D1 寫入、發送 LINE、建立或重設帳號。遵守既有正式上線與備份還原閘門。此為待操作員驗證的清單，不是已完成的現場紀錄。

## 版本與安全界線

- Local：SQLite 真實交易；Vercel Demo：瀏覽器虛構資料，不使用真實帳密；Cloudflare Native：Session、CSRF、門市授權與 D1 實際營運資料。
- 兩項批次寫入功能需要現有 Native login/order gate 及新增 `CLOUD_NATIVE_ORDER_BATCH_WRITE_GATE=operator-released`；進價驗收另外要求現有 `CLOUD_NATIVE_PRICE_WRITE_GATE=operator-released`。不修改 repo 內 Production vars；保留 `keep_vars`。
- `GET /api/native/status` 的 `order_batch_write_enabled` 與 `order_batch_priced_receipt_enabled` 僅為目前 capability，不證明底層 Dashboard 原始 gate 值或真正 D1 資料完整。
- 既有 `/api/order` 單品項路由保留；`/api/command` 不開放批次正式寫入。LINE 僅明確複製／分享草稿與人工確認，不代表送達或已讀。

## Gate 與驗收順序

| 步驟 | 所需證據 | 未完成處置 |
|---|---|---|
| 1. 原始碼 | #285–#292 與後續修正已合併、最新 SHA Hosted CI/正式 Codex、主線 CI | 停止 |
| 2. 版本與備份 | 操作員核對 Active Worker Version / Build Commit、正式 DB binding、有效加密備份與已核准回復程序；既有異機回復限制仍適用 | 停止，不靠 CI 代替 |
| 3. 非正式環境 | 另行核准隔離的可丟棄 D1；Native 登入、門市與角色、同版 schema、真實 D1 batch receipt／rollback；禁止匯入正式資料 | 保留 Gate off |
| 4. 瀏覽器 UAT | PC 及手機以測試業主／主管／員工，驗證清單、60項、門市建議、庫存缺口、手動修改供應商、整單預覽、核准、複製、分享（不實際傳訊）、人工確認、取消、驗收；驗證登出與跨店拒絕 | 不發布 |
| 5. 價格 UAT | 未填價可純驗收；選填金額、單位、生效日期；無效價格整單拒絕，成功時 stock、歷史進價、audit 精確，重送拒絕，價格 gate off 仍可純驗收 | 不開價格能力 |
| 6. 正式發布 | 經業主明確核准維護窗口、確切 SHA 與操作員；先部署但新增 gate 保持關閉，核對 Active Version、匿名 status、既有單品項功能 | 停止／依既有回復程序 |
| 7. 正式啟用 | 經另行核准設定批次 gate；價格 gate 僅沿用原先合法授權或另行核准，不擅自變更。測試用寫入須有獨立授權及可追蹤資料處置；不可傳真實 LINE 或假造實際進貨。 | 關閉新增 gate、核實既有流程 |
| 8. 結案 | 版本、時間、操作者、status（無秘密）、授權、UAT 與回復證據全部記錄，確認原始 #284 缺口解除 | 維持 OPEN |

## 回退與不確定結果

先由可信任操作員停用新增批次 gate，保留既有單品項／價格授權及已提交的真實營運紀錄。不得直接刪除庫存流水或歷史進價以回退；若 HTTP 回應不確定，先查完整 POB 單號及稽核，勿重送。必要時依現有受控 Worker rollback 及 D1 復原程序，另行核准。變更後再次核實 Active Version、status 與既有功能；不將 Cookie、Token、密碼或真實供應商／營運資料貼到 Issue。

## 自動化證據

`tests/order-batch-three-version-parity.test.js` 使用共同業務情境：三品項兩供應商、核准前拒絕、核准後 LINE 草稿及一次人工確認、無效進價整單拒絕、只對一個品項記價但兩個品項入庫、重送拒絕、另一張供應商單保持獨立再取消。Local 與 Native 使用獨立合成 SQLite，Demo 使用 VM 虛構資料。Native 走實際 Worker 路由與 synthetic D1 adapter；不等於 Cloudflare 遠端 D1、真實瀏覽器或正式部署驗收。Demo 沒有真實角色安全邊界，且展示資料來源／編號與正式庫不同；不要求三版 HTTP/status/DB bytes 完全一致。

## 唯讀登入驗收工具相容性

既有 `run-native-owner-login-uat-preflight.bat` 與 `run-native-owner-login-uat-closeout.bat` 同步要求 `/api/native/status` 的全部十一個寫入 capability 欄位為布林 false（包含新批次叫貨、進價驗收與既有 Stock V4、供應商退貨）；缺欄位、字串或 true 一律停止。`all_eleven_status_write_capabilities_closed=true` 僅代表匿名 status 回應，不證明 Dashboard 原始設定、Session 撤銷或發布授權。此兩支工具限既有**完全唯讀登入 UAT**，不應用於正在正常營運且已核准寫入的站點；不會執行設定變更。正式營運批次 Gate 的檢查依本文件前述受控發布程序。
