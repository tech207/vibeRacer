import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

const VALID_CATEGORIES = ['CAR', 'DRIFT', 'CRAWLER', 'ACCESSORY', 'BUNDLE']

export async function GET(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const q        = searchParams.get('q')?.trim()
  const category = searchParams.get('category')?.toUpperCase()
  const status   = searchParams.get('status') // 'active' | 'inactive'

  const where = {
    ...(q && { name: { contains: q, mode: 'insensitive' } }),
    ...(category && VALID_CATEGORIES.includes(category) && { category }),
    ...(status === 'active'   && { isActive: true }),
    ...(status === 'inactive' && { isActive: false }),
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { course: { select: { id: true, name: true } } },
  })
  return NextResponse.json(products)
}

export async function POST(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { name, slug, description, price, oldPrice, category, brand, stock, badge, images, courseId, isActive } = body

  if (!name || !slug || !description || !price || !category) {
    return NextResponse.json({ error: '缺少必填欄位' }, { status: 400 })
  }
  if (!VALID_CATEGORIES.includes(category)) {
    return NextResponse.json({ error: '無效的分類' }, { status: 400 })
  }

  try {
    const product = await prisma.product.create({
      data: {
        name, slug, description,
        price:    Number(price),
        oldPrice: oldPrice ? Number(oldPrice) : null,
        category,
        brand:    brand || 'Vibe Racer',
        stock:    Number(stock ?? 0),
        badge:    badge || null,
        images:   images ?? [],
        isActive: isActive !== false,
        courseId: courseId || null,
      },
    })
    return NextResponse.json(product, { status: 201 })
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Slug 已存在，請更換' }, { status: 409 })
    throw e
  }
}
