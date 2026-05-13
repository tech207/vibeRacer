# VIBE RACER

RC 遙控車商城與課程平台。購買車款商品後可解鎖對應線上課程。

## 技術棧

- **前端** — Next.js 14 App Router + Tailwind CSS
- **後端** — Next.js API Routes
- **資料庫** — PostgreSQL（Prisma ORM）
- **驗證** — NextAuth.js v5（Credentials + Google OAuth）
- **金流** — 綠界 ECPay
- **圖片** — Cloudinary CDN

---

## 本地開發啟動

### 1. Clone 專案

```bash
git clone https://github.com/YOUR_NAME/vibe-racer.git
cd vibe-racer
```

### 2. 安裝依賴

```bash
npm install
```

### 3. 設定環境變數

```bash
cp .env.example .env.local
```

開啟 `.env.local`，填入以下必要值：

| 變數 | 說明 |
|------|------|
| `DATABASE_URL` | Prisma CLI 用的資料庫連線字串 |
| `DIRECT_DATABASE_URL` | PrismaClient 直連 PostgreSQL 字串 |
| `NEXTAUTH_SECRET` | 任意隨機字串（`openssl rand -base64 32`） |
| `NEXTAUTH_URL` | 本地填 `http://localhost:3000` |

### 4. 啟動本機資料庫（Prisma Postgres）

```bash
npx prisma dev
```

> 保持此 terminal 開著，它會在背景持續運行。

### 5. 同步資料庫 Schema

開新 terminal，執行：

```bash
npx prisma db push
```

### 6. 注入測試資料

```bash
npx prisma db seed
```

會建立：
- 1 位管理員帳號（`admin@vibracer.tw`）
- 4 筆課程
- 6 筆商品（各 Category 各一筆）

### 7. 啟動開發伺服器

```bash
npm run dev
```

瀏覽器開啟 [http://localhost:3000](http://localhost:3000)

---

## 常用指令

```bash
npm run dev          # 啟動開發伺服器
npm run build        # 建置 production
npx prisma db push   # 同步 Schema 到資料庫
npx prisma db seed   # 注入測試資料
npx prisma studio    # 開啟 Prisma GUI
```

---

## 目錄結構

```
app/
├── (public)/        # 公開頁面（首頁、商城、課程、登入）
├── (auth)/          # 需登入（購物車、結帳、會員中心）
└── api/             # API Routes

components/
├── layout/          # Navbar、Footer
└── ui/              # Button、Toast

lib/
├── auth.js          # NextAuth 設定
└── prisma.js        # Prisma client singleton

prisma/
├── schema.prisma    # 資料庫 Schema
└── seed.js          # 測試資料
```

---

## 部署（Vercel）

1. 推上 GitHub
2. 前往 [vercel.com](https://vercel.com) → Import Repository
3. Framework 選 **Next.js**（自動偵測）
4. 在 **Environment Variables** 填入 `.env.example` 中的所有變數（改為正式環境的值）
5. Deploy → 取得 `.vercel.app` 網址
6. 之後每次 `git push main` 自動重新部署

---

*VIBE RACER © 2025 — Built with ⚡ in Taiwan*
