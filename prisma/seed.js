require('dotenv/config')
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require('@prisma/client')

const adapter = new PrismaPg({ connectionString: process.env.DIRECT_DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 開始注入測試資料...')

  // ── User ─────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@vibracer.tw' },
    update: {},
    create: {
      email: 'admin@vibracer.tw',
      name: 'Admin',
      role: 'ADMIN',
    },
  })
  console.log('✅ User:', admin.email)

  // ── Courses ───────────────────────────────────────
  const courses = await Promise.all([
    prisma.course.upsert({
      where: { slug: 'rc-beginner' },
      update: {},
      create: {
        name: 'RC 入門基礎課程',
        slug: 'rc-beginner',
        description: '從零開始認識遙控車的構造、操控技巧與基本保養。',
        price: 1990,
        level: '入門',
        type: '基礎課程',
        duration: '6 小時',
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { slug: 'drift-master' },
      update: {},
      create: {
        name: '漂移技術精進班',
        slug: 'drift-master',
        description: '系統學習漂移技巧，包含過彎、反打與甩尾節奏控制。',
        price: 2990,
        level: '中級',
        type: '基礎課程',
        duration: '8 小時',
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { slug: 'arduino-control' },
      update: {},
      create: {
        name: 'Arduino 硬體控制整合',
        slug: 'arduino-control',
        description: '用 Arduino 客製化遙控器、感測器整合與 PWM 訊號調整。',
        price: 3990,
        level: '初級',
        type: '硬體控制',
        duration: '10 小時',
        isActive: true,
      },
    }),
    prisma.course.upsert({
      where: { slug: 'ai-autopilot' },
      update: {},
      create: {
        name: 'AI 自動駕駛應用',
        slug: 'ai-autopilot',
        description: '結合電腦視覺與機器學習，打造具備自動循跡能力的 RC 車。',
        price: 5990,
        level: '進階',
        type: 'AI 應用',
        duration: '15 小時',
        isActive: true,
      },
    }),
  ])
  console.log(`✅ Courses: ${courses.length} 筆`)

  // ── Products ──────────────────────────────────────
  const products = await Promise.all([
    prisma.product.upsert({
      where: { slug: 'vr-x1-electric-car' },
      update: {},
      create: {
        name: 'VR-X1 電動遙控車',
        slug: 'vr-x1-electric-car',
        description: '入門款四驅電動遙控車，最高速度 40km/h，防塵防濺水設計，適合戶外場地。',
        price: 4990,
        oldPrice: 5990,
        category: 'CAR',
        brand: 'Vibe Racer',
        images: ['https://placehold.co/600x400/111118/00FFB2?text=VR-X1'],
        stock: 20,
        badge: 'HOT',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'vr-d3-drift' },
      update: {},
      create: {
        name: 'VR-D3 漂移競技車',
        slug: 'vr-d3-drift',
        description: '後輪驅動漂移專用車型，預裝漂移輪胎，可調避震器，適合室內漂移場地。',
        price: 7890,
        category: 'DRIFT',
        brand: 'Vibe Racer',
        images: ['https://placehold.co/600x400/111118/FF2D78?text=VR-D3'],
        stock: 15,
        badge: 'NEW',
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'vr-c2-crawler' },
      update: {},
      create: {
        name: 'VR-C2 越野攀爬車',
        slug: 'vr-c2-crawler',
        description: '1:10 比例攀岩車，高扭力馬達，鋼製傳動軸，攀爬角度可達 45 度。',
        price: 9800,
        category: 'CRAWLER',
        brand: 'Vibe Racer',
        images: ['https://placehold.co/600x400/111118/FFE600?text=VR-C2'],
        stock: 8,
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'aluminum-servo-arm' },
      update: {},
      create: {
        name: '鋁合金舵機臂組',
        slug: 'aluminum-servo-arm',
        description: '航空級鋁合金材質，多孔位調整設計，適用主流舵機規格。',
        price: 390,
        category: 'ACCESSORY',
        brand: 'Vibe Racer',
        images: ['https://placehold.co/600x400/111118/E8E8F0?text=Servo+Arm'],
        stock: 50,
        isActive: true,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'beginner-bundle' },
      update: {},
      create: {
        name: '新手入門套組',
        slug: 'beginner-bundle',
        description: 'VR-X1 電動車 + 入門基礎課程，一次擁有車與技術，最超值組合。',
        price: 5990,
        oldPrice: 6980,
        category: 'BUNDLE',
        brand: 'Vibe Racer',
        images: ['https://placehold.co/600x400/111118/00FFB2?text=Bundle'],
        stock: 10,
        badge: 'SALE',
        isActive: true,
        courseId: courses[0].id,
      },
    }),
    prisma.product.upsert({
      where: { slug: 'ai-bundle' },
      update: {},
      create: {
        name: 'AI 自駕套組',
        slug: 'ai-bundle',
        description: 'VR-X1 電動車 + AI 自動駕駛課程，玩車同時學 AI，工程師必備。',
        price: 9980,
        oldPrice: 10980,
        category: 'BUNDLE',
        brand: 'Vibe Racer',
        images: ['https://placehold.co/600x400/111118/FF2D78?text=AI+Bundle'],
        stock: 5,
        badge: 'HOT',
        isActive: true,
        courseId: courses[3].id,
      },
    }),
  ])
  console.log(`✅ Products: ${products.length} 筆`)

  console.log('\n🎉 Seed 完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
