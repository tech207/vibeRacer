# 🏎️ VIBE RACER — 技術架構文件

> **版本：** v1.0.0  
> **最後更新：** 2025-04-30  
> **部署平台：** Vercel + PlanetScale (MySQL)

---

## 📐 技術選型總覽

| 層次 | 技術 | 說明 |
|------|------|------|
| 前端框架 | Next.js 14 (App Router) | SSR/SSG/ISR 全支援，Vercel 原生最佳化 |
| 前端語言 | JavaScript (JSX) | 不使用 TypeScript，降低學習門檻 |
| UI 樣式 | Tailwind CSS | Utility-first，快速開發 |
| 後端 API | Next.js API Routes | 同倉庫，無需獨立後端服務 |
| 資料庫 | MySQL (PlanetScale) | Serverless MySQL，Vercel 部署友好 |
| ORM | Prisma | 型別安全查詢，MySQL 支援完整 |
| 驗證系統 | NextAuth.js v5 | Session / JWT，支援第三方登入 |
| 付款系統 | 綠界 ECPay | 台灣主流金流，支援信用卡/超商 |
| 圖片儲存 | Cloudinary | 商品圖片 CDN，免費方案夠用 |
| 版本控制 | GitHub | 主分支保護，PR 工作流程 |
| 部署 | Vercel | GitHub 自動 CI/CD，零設定 |

---

## 🗂️ 專案目錄結構

```
vibe-racer/
├── app/                          # Next.js App Router
│   ├── (public)/                 # 公開頁面群組
│   │   ├── page.jsx              # 首頁
│   │   ├── about/page.jsx        # 關於我們
│   │   ├── shop/
│   │   │   ├── page.jsx          # 商城列表
│   │   │   └── [id]/page.jsx     # 商品詳情
│   │   └── courses/
│   │       ├── page.jsx          # 課程列表
│   │       └── [id]/page.jsx     # 課程詳情
│   ├── (auth)/                   # 需要登入
│   │   ├── cart/page.jsx         # 購物車
│   │   ├── member/
│   │   │   ├── page.jsx          # 會員中心
│   │   │   ├── orders/page.jsx   # 訂單記錄
│   │   │   └── courses/page.jsx  # 我的課程
│   │   └── checkout/page.jsx     # 結帳
│   ├── api/                      # API Routes (後端)
│   │   ├── auth/[...nextauth]/route.js
│   │   ├── products/
│   │   │   ├── route.js          # GET 所有商品
│   │   │   └── [id]/route.js     # GET 單一商品
│   │   ├── courses/
│   │   │   ├── route.js          # GET 所有課程
│   │   │   └── [id]/route.js     # GET 課程 + 權限驗證
│   │   ├── cart/route.js         # GET/POST/DELETE 購物車
│   │   ├── orders/
│   │   │   ├── route.js          # POST 建立訂單
│   │   │   └── [id]/route.js     # GET 訂單詳情
│   │   ├── payment/
│   │   │   ├── create/route.js   # 建立綠界付款
│   │   │   └── callback/route.js # 綠界付款回調
│   │   └── upload/route.js       # Cloudinary 圖片上傳
│   └── layout.jsx                # Root layout
│
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── shop/
│   │   ├── ProductCard.jsx
│   │   ├── ProductGrid.jsx
│   │   └── FilterSidebar.jsx
│   ├── courses/
│   │   ├── CourseCard.jsx
│   │   └── LockOverlay.jsx
│   ├── cart/
│   │   ├── CartItem.jsx
│   │   └── CartSummary.jsx
│   └── ui/
│       ├── Button.jsx
│       ├── Badge.jsx
│       └── Toast.jsx
│
├── lib/
│   ├── prisma.js                 # Prisma client singleton
│   ├── auth.js                   # NextAuth 設定
│   ├── ecpay.js                  # 綠界金流工具
│   ├── cloudinary.js             # 圖片上傳工具
│   └── course-access.js          # 課程解鎖邏輯
│
├── prisma/
│   ├── schema.prisma             # 資料庫 Schema
│   └── seed.js                   # 初始資料 (商品/課程)
│
├── public/
│   └── images/
│
├── .env.local                    # 環境變數 (不推上 GitHub)
├── .env.example                  # 環境變數範例 (推上 GitHub)
├── .gitignore
├── next.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

---

## 🗄️ 資料庫 Schema (Prisma)

```prisma
// prisma/schema.prisma

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ── 使用者 ──────────────────────────────────────
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?   // 本地登入用，Google 登入不需要
  role          Role      @default(USER)
  points        Int       @default(0)
  createdAt     DateTime  @default(now())

  accounts      Account[]
  sessions      Session[]
  orders        Order[]
  courseAccess  CourseAccess[]
  cartItems     CartItem[]
}

enum Role {
  USER
  ADMIN
}

// ── NextAuth 必要 Model ──────────────────────────
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  access_token      String? @db.Text
  refresh_token     String? @db.Text
  expires_at        Int?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

// ── 商品 ────────────────────────────────────────
model Product {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String   @db.Text
  price       Int      // 儲存分 (NT$12800 → 12800)
  oldPrice    Int?
  category    Category
  brand       String   @default("Vibe Racer")
  images      Json     // ["url1", "url2"]
  stock       Int      @default(0)
  badge       String?  // "NEW" | "HOT" | "SALE"
  isActive    Boolean  @default(true)
  courseId    String?  // 若為課程套組，關聯課程
  createdAt   DateTime @default(now())

  orderItems  OrderItem[]
  cartItems   CartItem[]
  course      Course?   @relation(fields: [courseId], references: [id])
}

enum Category {
  CAR
  DRIFT
  CRAWLER
  ACCESSORY
  BUNDLE
}

// ── 課程 ────────────────────────────────────────
model Course {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String   @db.Text
  price       Int
  level       String   // "入門" | "初級" | "中級" | "進階"
  type        String   // "基礎課程" | "硬體控制" | "AI 應用"
  duration    String   // "10 小時"
  thumbnail   String?
  videoUrl    String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())

  products    Product[]         // 哪些商品可解鎖此課程
  access      CourseAccess[]
  orderItems  OrderItem[]
  cartItems   CartItem[]
}

// ── 課程解鎖紀錄 ────────────────────────────────
model CourseAccess {
  id          String   @id @default(cuid())
  userId      String
  courseId    String
  unlockedAt  DateTime @default(now())
  progress    Int      @default(0)  // 0-100 百分比
  lastWatchAt DateTime?

  user        User     @relation(fields: [userId], references: [id])
  course      Course   @relation(fields: [courseId], references: [id])
  @@unique([userId, courseId])
}

// ── 購物車 ──────────────────────────────────────
model CartItem {
  id        String  @id @default(cuid())
  userId    String
  productId String?
  courseId  String?
  qty       Int     @default(1)

  user      User     @relation(fields: [userId], references: [id])
  product   Product? @relation(fields: [productId], references: [id])
  course    Course?  @relation(fields: [courseId], references: [id])
}

// ── 訂單 ────────────────────────────────────────
model Order {
  id          String      @id @default(cuid())
  userId      String
  status      OrderStatus @default(PENDING)
  total       Int         // 總金額 (含運費)
  shipping    Int         @default(0)
  address     Json?       // { name, phone, city, address }
  paymentId   String?     // 綠界交易編號
  paidAt      DateTime?
  createdAt   DateTime    @default(now())

  user        User        @relation(fields: [userId], references: [id])
  items       OrderItem[]
}

enum OrderStatus {
  PENDING     // 待付款
  PAID        // 已付款
  SHIPPING    // 配送中
  DONE        // 完成
  CANCELLED   // 取消
}

model OrderItem {
  id        String  @id @default(cuid())
  orderId   String
  productId String?
  courseId  String?
  price     Int
  qty       Int

  order     Order    @relation(fields: [orderId], references: [id])
  product   Product? @relation(fields: [productId], references: [id])
  course    Course?  @relation(fields: [courseId], references: [id])
}
```

---

## 🔌 API Routes 設計

### 商品

```
GET    /api/products              # 取得商品列表 (支援 ?category=car&sort=price)
GET    /api/products/:id          # 取得單一商品詳情
POST   /api/products              # [ADMIN] 新增商品
PUT    /api/products/:id          # [ADMIN] 更新商品
DELETE /api/products/:id          # [ADMIN] 刪除商品
```

### 課程

```
GET    /api/courses               # 取得課程列表 (含解鎖狀態)
GET    /api/courses/:id           # 取得課程詳情 + 影片 (需驗證解鎖)
PUT    /api/courses/:id/progress  # [AUTH] 更新課程進度
```

### 購物車

```
GET    /api/cart                  # [AUTH] 取得購物車
POST   /api/cart                  # [AUTH] 加入商品
PUT    /api/cart/:id              # [AUTH] 更新數量
DELETE /api/cart/:id              # [AUTH] 移除單項
DELETE /api/cart                  # [AUTH] 清空購物車
```

### 訂單 & 付款

```
POST   /api/orders                # [AUTH] 建立訂單 → 回傳綠界付款表單
GET    /api/orders                # [AUTH] 取得訂單列表
GET    /api/orders/:id            # [AUTH] 取得訂單詳情
POST   /api/payment/callback      # 綠界付款成功回調 (解鎖課程)
```

### 會員

```
GET    /api/member                # [AUTH] 取得會員資料
GET    /api/member/courses        # [AUTH] 取得已解鎖課程 + 進度
```

---

## 🔐 課程解鎖邏輯

```
購買流程：
1. 使用者加入「課程套組商品」至購物車
2. 結帳 → 建立 Order
3. 導向綠界付款頁
4. 付款成功 → 綠界 POST /api/payment/callback
5. 驗證綠界簽名 → 更新 Order status = PAID
6. 查詢 Order items 中的課程關聯
7. 建立 CourseAccess 記錄
8. 使用者即可進入課程頁面觀看

解鎖驗證（每次進入課程）：
- 檢查 Session → 是否登入
- 查詢 CourseAccess where userId + courseId
- 有記錄 → 允許；無記錄 → 顯示鎖定，引導購買
```

---

## 🌿 GitHub 工作流程

### 分支策略

```
main          ← 正式環境 (Vercel 自動部署)
  └── dev     ← 開發整合分支
        └── feature/xxx   ← 功能開發分支
        └── fix/xxx       ← Bug 修復分支
```

### 初始化流程

```bash
# 1. 建立專案
npx create-next-app@latest vibe-racer --js --tailwind --app --no-src-dir

# 2. 安裝依賴
cd vibe-racer
npm install prisma @prisma/client next-auth@beta cloudinary

# 3. 初始化 Prisma
npx prisma init

# 4. 初始化 Git
git init
git add .
git commit -m "init: vibe racer project scaffold"

# 5. 推上 GitHub
git remote add origin https://github.com/YOUR_NAME/vibe-racer.git
git branch -M main
git push -u origin main
```

### .gitignore 重要項目

```gitignore
.env.local
.env
node_modules/
.next/
prisma/migrations/   # 可視情況加入追蹤
```

---

## 🚀 Vercel 部署設定

### 步驟

```
1. 前往 vercel.com → Import Git Repository → 選 vibe-racer
2. Framework: Next.js (自動偵測)
3. 設定環境變數 (見下方)
4. Deploy → 取得 .vercel.app 網址
5. 之後每次 push main → 自動重新部署
```

### 環境變數

在 Vercel Dashboard → Settings → Environment Variables 填入：

```env
# 資料庫 (PlanetScale)
DATABASE_URL="mysql://user:pass@host/vibe-racer?sslaccept=strict"

# NextAuth
NEXTAUTH_SECRET="your-random-secret-32chars"
NEXTAUTH_URL="https://vibe-racer.vercel.app"

# Google OAuth (可選，第三方登入)
GOOGLE_CLIENT_ID="xxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="xxx"

# Cloudinary (商品圖片)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="xxx"
CLOUDINARY_API_SECRET="xxx"

# 綠界 ECPay (台灣金流)
ECPAY_MERCHANT_ID="xxx"
ECPAY_HASH_KEY="xxx"
ECPAY_HASH_IV="xxx"
ECPAY_API_URL="https://payment.ecpay.com.tw/Cashier/AioCheckOut/V5"
```

本地開發複製到 `.env.local`

---

## 📦 推薦套件清單

```json
{
  "dependencies": {
    "next": "14.x",
    "react": "18.x",
    "react-dom": "18.x",
    "next-auth": "^5.0.0-beta",
    "@prisma/client": "^5.x",
    "cloudinary": "^2.x",
    "prisma": "^5.x",
    "tailwindcss": "^3.x",
    "clsx": "^2.x",
    "zustand": "^4.x"       // 前端全域狀態 (購物車)
  },
  "devDependencies": {
    "eslint": "^8.x",
    "eslint-config-next": "14.x",
    "autoprefixer": "^10.x",
    "postcss": "^8.x"
  }
}
```

### 為什麼選這些？

| 套件 | 理由 |
|------|------|
| **Next.js 14** | Vercel 原生，App Router SSR，對 SEO 商品頁友好 |
| **Prisma** | MySQL ORM，Schema 即文件，migration 清楚 |
| **PlanetScale** | Serverless MySQL，Vercel 無法長連線，PS 完美解決 |
| **NextAuth v5** | 支援 App Router，Session + JWT 二選一 |
| **Zustand** | 輕量前端狀態管理，管理購物車比 Redux 簡單 10 倍 |
| **Cloudinary** | 免費 25GB，自動壓縮圖片，Next/Image 整合好 |
| **綠界 ECPay** | 台灣最通用，支援信用卡/ATM/超商，有 sandbox 測試 |

---

## 🔄 開發環境建置

```bash
# Clone 專案
git clone https://github.com/YOUR_NAME/vibe-racer.git
cd vibe-racer

# 安裝依賴
npm install

# 複製環境變數
cp .env.example .env.local
# 填入 .env.local 的值

# 同步資料庫 Schema
npx prisma db push

# 注入測試資料
npx prisma db seed

# 啟動開發伺服器
npm run dev
# → http://localhost:3000
```

---

## 🗺️ 開發里程碑

```
Phase 1 — 基礎架構 (Week 1-2)
  ✅ Next.js 初始化 + 目錄結構
  ✅ Tailwind + 全域樣式
  ✅ Prisma Schema + PlanetScale 連線
  ✅ NextAuth 登入/註冊
  ✅ GitHub repo + Vercel 部署

Phase 2 — 商城功能 (Week 3-4)
  □ 商品 API + 列表頁
  □ 商品詳情頁
  □ 篩選/搜尋功能
  □ Cloudinary 圖片上傳

Phase 3 — 購物車 & 金流 (Week 5-6)
  □ Zustand 購物車狀態
  □ 購物車 API
  □ 結帳頁面
  □ 綠界 ECPay 整合
  □ 付款回調 + 訂單建立

Phase 4 — 課程系統 (Week 7-8)
  □ 課程列表 + 詳情頁
  □ 課程解鎖邏輯
  □ 進度追蹤
  □ 會員中心

Phase 5 — 優化上線 (Week 9)
  □ Admin 後台 (商品/訂單管理)
  □ SEO Meta 標籤
  □ 效能優化
  □ 正式網域設定
```

---

*VIBE RACER © 2025 — Built with ⚡ in Taiwan*
