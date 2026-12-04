# Taff Dessert Studio

`Taff Dessert Studio` 是一個以 `Next.js` 建置的甜點品牌網站，包含首頁、品牌故事（含聯絡資訊）、線上菜單與購物車結帳，部署在 **Vercel**。

商品、庫存、訂單存在 **Neon (PostgreSQL)**，圖片存在 **Vercel Blob**；兩者都由後台專案 `taff-backend` 管理（資料庫 schema 也在後台的 `migrations/`）。

## 功能

- 品牌導向的形象首頁與內容頁面
- 線上菜單，區分可宅配與限自取品項，依口味顯示可取貨日期
- 購物車支援品項、口味、取貨日與數量管理
- `POST /api/order`：在同一個資料庫交易內驗證品項 / 價格 / 庫存、寫入訂單並扣庫存
- 後台異動後透過 `POST /api/revalidate` 即時更新快取

## 技術架構

- `Next.js 16` / `React 19` / `TypeScript` / `Tailwind CSS 4`
- `@neondatabase/serverless`（Neon Postgres 驅動）
- `zod`（訂單請求驗證）

## 路由

- `/` 首頁
- `/menu` 線上訂購菜單
- `/cart` 購物車與結帳表單
- `/brand` 關於塔芙（品牌故事 + 聯絡資訊）

## 本機開發

```bash
npm install
cp .env.example .env.local   # 填入 DATABASE_URL 與 ADMIN_SECRET_TOKEN
npm run dev                  # http://localhost:3000
```

資料表需先在後台專案執行 `npm run db:migrate` 建立。

| 變數                 | 說明                                               |
| -------------------- | -------------------------------------------------- |
| `DATABASE_URL`       | Neon 連線字串，與後台共用同一個資料庫               |
| `ADMIN_SECRET_TOKEN` | 驗證後台呼叫 `/api/revalidate` 的 token，需與後台一致 |

## 可用指令

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## 快取

| tag           | 內容                     | 失效時機                     |
| ------------- | ------------------------ | ---------------------------- |
| `menu`        | 品項與口味（不含庫存）   | 後台新增/修改/刪除品項、口味、庫存 |
| `site-images` | 首頁 / 品牌頁固定圖片網址 | 後台更換固定圖片               |

庫存每次請求即時讀取，不快取。

### `POST /api/revalidate`

Header `Authorization: <ADMIN_SECRET_TOKEN>`，body：

```json
{ "tag": "menu" }
```

## 部署到 Vercel

1. 在 Vercel 匯入此 repo，並連結與後台相同的 Neon 資料庫（會注入 `DATABASE_URL`）。
2. 設定 `ADMIN_SECRET_TOKEN`（與後台相同）。
3. 部署後把前台正式網址填到後台的 `FRONTEND_URL`。

## 專案結構

```text
app/                  Next.js App Router 頁面與 API routes
components/           頁面元件與購物車相關 UI
context/              購物車狀態管理
hooks/                加入購物車 / 結帳表單邏輯
lib/                  資料庫 (db.ts)、菜單讀取、訂單驗證與寫入
constants/            靜態常數資料
```
