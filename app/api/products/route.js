import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// ── GET /api/products ─────────────────────────────────────────────────────────
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')?.toUpperCase()
    const sort     = searchParams.get('sort') || 'newest'
    const q        = searchParams.get('q')?.trim()

    const VALID_CATEGORIES = ['CAR', 'DRIFT', 'CRAWLER', 'ACCESSORY', 'BUNDLE']

    const where = {
      isActive: true,
      ...(category && VALID_CATEGORIES.includes(category) && { category }),
      ...(q && { name: { contains: q, mode: 'insensitive' } }),
    }

    const orderBy =
      sort === 'price_asc'  ? { price: 'asc' } :
      sort === 'price_desc' ? { price: 'desc' } :
                              { createdAt: 'desc' }

    const products = await prisma.product.findMany({
      where,
      orderBy,
      select: {
        id: true, name: true, slug: true, price: true, oldPrice: true,
        category: true, brand: true, images: true, stock: true,
        badge: true, courseId: true, createdAt: true,
      },
    })

    return NextResponse.json({ products, total: products.length })
  } catch (err) {
    console.error('[GET /api/products]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}

// ── POST /api/products ────────────────────────────────────────────────────────
export async function POST(req) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: '權限不足' }, { status: 403 })
    }

    const body = await req.json()
    const { name, description, price, category, brand, stock, images, oldPrice, badge, courseId } = body

    if (!name || !description || !price || !category || !images?.length) {
      return NextResponse.json({ error: '缺少必要欄位' }, { status: 400 })
    }

    const slug = name
      .toLowerCase()
      .replace(/[\s_]+/g, '-')
      .replace(/[^\w-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price: Number(price),
        oldPrice: oldPrice ? Number(oldPrice) : null,
        category,
        brand: brand || 'Vibe Racer',
        images,
        stock: stock ? Number(stock) : 0,
        badge: badge || null,
        courseId: courseId || null,
      },
    })

    return NextResponse.json({ product }, { status: 201 })
  } catch (err) {
    if (err.code === 'P2002') {
      return NextResponse.json({ error: '商品 slug 重複，請更換名稱' }, { status: 409 })
    }
    console.error('[POST /api/products]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}
