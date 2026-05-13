import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// ── GET /api/products/[id] ────────────────────────────────────────────────────
export async function GET(req, { params }) {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
        isActive: true,
      },
      include: {
        course: {
          select: { id: true, name: true, slug: true, level: true, duration: true },
        },
      },
    })

    if (!product) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    return NextResponse.json({ product })
  } catch (err) {
    console.error('[GET /api/products/[id]]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}

// ── PUT /api/products/[id] ────────────────────────────────────────────────────
export async function PUT(req, { params }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: '權限不足' }, { status: 403 })
    }

    const existing = await prisma.product.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    const body = await req.json()
    const { name, description, price, oldPrice, category, brand, images, stock, badge, courseId, isActive } = body

    const data = {
      ...(name        !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(price       !== undefined && { price: Number(price) }),
      ...(oldPrice    !== undefined && { oldPrice: oldPrice ? Number(oldPrice) : null }),
      ...(category    !== undefined && { category }),
      ...(brand       !== undefined && { brand }),
      ...(images      !== undefined && { images }),
      ...(stock       !== undefined && { stock: Number(stock) }),
      ...(badge       !== undefined && { badge }),
      ...(courseId    !== undefined && { courseId }),
      ...(isActive    !== undefined && { isActive }),
    }

    if (name && name !== existing.name) {
      data.slug = name
        .toLowerCase()
        .replace(/[\s_]+/g, '-')
        .replace(/[^\w-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    }

    const product = await prisma.product.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json({ product })
  } catch (err) {
    if (err.code === 'P2002') {
      return NextResponse.json({ error: '商品 slug 重複，請更換名稱' }, { status: 409 })
    }
    console.error('[PUT /api/products/[id]]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}

// ── DELETE /api/products/[id] ─────────────────────────────────────────────────
export async function DELETE(req, { params }) {
  try {
    const session = await auth()
    if (session?.user?.role !== 'ADMIN') {
      return NextResponse.json({ error: '權限不足' }, { status: 403 })
    }

    const existing = await prisma.product.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ error: '商品不存在' }, { status: 404 })
    }

    await prisma.product.update({
      where: { id: params.id },
      data: { isActive: false },
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/products/[id]]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}
