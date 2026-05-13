import crypto from 'crypto'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const PAYMENT_TYPE = 'aio'
const CHOOSE_PAYMENT = 'ALL'
const ENCRYPT_TYPE = 1

const ORDER_INCLUDE = {
  items: {
    include: {
      product: { select: { name: true, images: true } },
      course: { select: { name: true } },
    },
  },
}

function jsonError(message, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

function sanitizePositiveInt(value) {
  const number = Number(value)
  if (!Number.isInteger(number) || number <= 0) return null
  return number
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function buildAutoSubmitForm(action, params, method = 'POST') {
  const inputs = Object.entries(params)
    .map(([name, value]) => (
      `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}" />`
    ))
    .join('')

  return `<!doctype html><html><body><form method="${escapeHtml(method)}" action="${escapeHtml(action)}">${inputs}</form></body></html>`
}

function getBaseUrl(req) {
  return (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    new URL(req.url).origin
  ).replace(/\/$/, '')
}

function formatTaipeiDate(date) {
  const parts = new Intl.DateTimeFormat('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const get = (type) => parts.find((part) => part.type === type)?.value
  return `${get('year')}/${get('month')}/${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`
}

function createMerchantTradeNo() {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `VR${timestamp}${random}`.slice(0, 20)
}

function isConfigured(value) {
  return Boolean(value && value !== 'xxx' && !value.includes('your-'))
}

function encodeForEcpay(value) {
  return encodeURIComponent(value)
    .toLowerCase()
    .replaceAll('%20', '+')
    .replaceAll('%2d', '-')
    .replaceAll('%5f', '_')
    .replaceAll('%2e', '.')
    .replaceAll('%21', '!')
    .replaceAll('%2a', '*')
    .replaceAll('%28', '(')
    .replaceAll('%29', ')')
}

function createCheckMacValue(params, hashKey, hashIv) {
  const sortedKeys = Object.keys(params).sort((a, b) => (
    a.toLowerCase().localeCompare(b.toLowerCase())
  ))
  const raw = [
    `HashKey=${hashKey}`,
    ...sortedKeys.map((key) => `${key}=${params[key]}`),
    `HashIV=${hashIv}`,
  ].join('&')

  return crypto
    .createHash('sha256')
    .update(encodeForEcpay(raw))
    .digest('hex')
    .toUpperCase()
}

function buildPaymentForm(req, order, merchantTradeNo) {
  const merchantId = process.env.ECPAY_MERCHANT_ID
  const hashKey = process.env.ECPAY_HASH_KEY
  const hashIv = process.env.ECPAY_HASH_IV
  const apiUrl = process.env.ECPAY_API_URL
  const baseUrl = getBaseUrl(req)

  if (![merchantId, hashKey, hashIv, apiUrl].every(isConfigured)) {
    return buildAutoSubmitForm(`${baseUrl}/member/orders`, { orderId: order.id }, 'GET')
  }

  const itemNames = order.items
    .map((item) => item.product?.name ?? item.course?.name ?? 'Vibe Racer Item')
    .join('#')
    .slice(0, 200)

  const params = {
    MerchantID: merchantId,
    MerchantTradeNo: merchantTradeNo,
    MerchantTradeDate: formatTaipeiDate(order.createdAt),
    PaymentType: PAYMENT_TYPE,
    TotalAmount: order.total,
    TradeDesc: 'Vibe Racer Order',
    ItemName: itemNames || 'Vibe Racer Order',
    ReturnURL: `${baseUrl}/api/payment/callback`,
    ClientBackURL: `${baseUrl}/member/orders`,
    ChoosePayment: CHOOSE_PAYMENT,
    EncryptType: ENCRYPT_TYPE,
  }

  return buildAutoSubmitForm(apiUrl, {
    ...params,
    CheckMacValue: createCheckMacValue(params, hashKey, hashIv),
  })
}

async function resolveOrderItems(items) {
  const normalized = items.map((item) => {
    const qty = sanitizePositiveInt(item?.qty)
    const productId = item?.productId || null
    const courseId = item?.courseId || null

    if (!qty || (!productId && !courseId) || (productId && courseId)) return null
    return { productId, courseId, qty }
  })

  if (normalized.some((item) => item === null)) {
    throw new Error('訂單品項格式不正確')
  }

  const [products, courses] = await Promise.all([
    prisma.product.findMany({
      where: {
        id: { in: normalized.map((item) => item.productId).filter(Boolean) },
        isActive: true,
      },
      select: { id: true, price: true, stock: true, courseId: true },
    }),
    prisma.course.findMany({
      where: {
        id: { in: normalized.map((item) => item.courseId).filter(Boolean) },
        isActive: true,
      },
      select: { id: true, price: true },
    }),
  ])

  const productById = new Map(products.map((product) => [product.id, product]))
  const courseById = new Map(courses.map((course) => [course.id, course]))

  return normalized.map((item) => {
    if (item.productId) {
      const product = productById.get(item.productId)
      if (!product) throw new Error('商品不存在或已下架')
      if (product.stock < item.qty) throw new Error('商品庫存不足')

      return {
        productId: product.id,
        courseId: product.courseId ?? null,
        price: product.price,
        qty: item.qty,
      }
    }

    const course = courseById.get(item.courseId)
    if (!course) throw new Error('課程不存在或已下架')

    return {
      productId: null,
      courseId: course.id,
      price: course.price,
      qty: item.qty,
    }
  })
}

function validateAddress(address) {
  if (!address || typeof address !== 'object') return null

  const normalized = {
    name: String(address.name ?? '').trim(),
    phone: String(address.phone ?? '').trim(),
    city: String(address.city ?? '').trim(),
    address: String(address.address ?? '').trim(),
  }

  if (!normalized.name || !normalized.phone || !normalized.city || !normalized.address) {
    return null
  }

  return normalized
}

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) return jsonError('請先登入', 401)

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: ORDER_INCLUDE,
    })

    return NextResponse.json(orders)
  } catch (err) {
    console.error('[GET /api/orders]', err)
    return jsonError('伺服器錯誤', 500)
  }
}

export async function POST(req) {
  try {
    const session = await auth()
    if (!session?.user?.id) return jsonError('請先登入', 401)

    const body = await req.json()
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return jsonError('訂單至少需要一個品項')
    }

    const address = validateAddress(body.address)
    if (!address) return jsonError('收件資料不完整')

    const [orderItems, siteConfig] = await Promise.all([
      resolveOrderItems(body.items),
      prisma.siteConfig.upsert({ where: { id: 'main' }, update: {}, create: { id: 'main' },
        select: { freeShippingThreshold: true, shippingFee: true } }),
    ])
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0)
    const shipping = subtotal >= siteConfig.freeShippingThreshold ? 0 : siteConfig.shippingFee
    const total = subtotal + shipping

    if (body.shipping !== undefined && Number(body.shipping) !== shipping) {
      return jsonError('運費金額不正確')
    }
    if (body.total !== undefined && Number(body.total) !== total) {
      return jsonError('訂單總額不正確')
    }

    const merchantTradeNo = createMerchantTradeNo()

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId: session.user.id,
          total,
          shipping,
          address,
          paymentId: merchantTradeNo,
          items: { create: orderItems },
        },
        include: ORDER_INCLUDE,
      })

      await tx.cartItem.deleteMany({ where: { userId: session.user.id } })

      return created
    })

    return NextResponse.json({
      orderId: order.id,
      html: buildPaymentForm(req, order, merchantTradeNo),
    }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/orders]', err)

    if (err instanceof SyntaxError) return jsonError('JSON 格式不正確')
    if (err.message) return jsonError(err.message)

    return jsonError('伺服器錯誤', 500)
  }
}
