import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

const VALID_CATEGORIES = ['CAR', 'DRIFT', 'CRAWLER', 'ACCESSORY', 'BUNDLE']

export async function GET(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const product = await prisma.product.findUnique({
    where: { id },
    include: { course: { select: { id: true, name: true, level: true } } },
  })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(product)
}

export async function PUT(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const body = await req.json()
  const { name, slug, description, price, oldPrice, category, brand, stock, badge, images, courseId, isActive } = body

  if (!name || !slug || !description || !price || !category) {
    return NextResponse.json({ error: '缺少必填欄位' }, { status: 400 })
  }
  if (!VALID_CATEGORIES.includes(category)) {
    return NextResponse.json({ error: '無效的分類' }, { status: 400 })
  }

  try {
    const product = await prisma.product.update({
      where: { id },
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
    return NextResponse.json(product)
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Slug 已存在，請更換' }, { status: 409 })
    if (e.code === 'P2025') return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    throw e
  }
}

export async function PATCH(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const body = await req.json()

  const allowed = ['isActive', 'stock', 'badge']
  const data = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowed.includes(k))
  )
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: '沒有可更新的欄位' }, { status: 400 })
  }

  try {
    const product = await prisma.product.update({ where: { id }, data })
    return NextResponse.json(product)
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    throw e
  }
}

export async function DELETE(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  try {
    const product = await prisma.product.update({ where: { id }, data: { isActive: false } })
    return NextResponse.json(product)
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    throw e
  }
}
