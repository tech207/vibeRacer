import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// ── GET /api/cart ─────────────────────────────────────────────────────────────
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 })
    }

    const items = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: {
        product: {
          select: {
            id: true, name: true, slug: true, price: true,
            images: true, category: true, stock: true,
          },
        },
        course: {
          select: { id: true, name: true, slug: true, price: true, level: true },
        },
      },
      orderBy: { id: 'asc' },
    })

    return NextResponse.json({ items })
  } catch (err) {
    console.error('[GET /api/cart]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}

// ── POST /api/cart ────────────────────────────────────────────────────────────
export async function POST(req) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 })
    }

    const { productId, courseId, qty = 1 } = await req.json()
    const quantity = Number(qty)

    if (!productId && !courseId) {
      return NextResponse.json({ error: '需提供 productId 或 courseId' }, { status: 400 })
    }
    if (productId && courseId) {
      return NextResponse.json({ error: 'productId 與 courseId 只能擇一提供' }, { status: 400 })
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json({ error: '數量須為大於 0 的整數' }, { status: 400 })
    }

    const where = {
      userId: session.user.id,
      ...(productId ? { productId } : { courseId }),
    }

    // Upsert: if already in cart, add qty
    const existing = await prisma.cartItem.findFirst({ where })

    const item = existing
      ? await prisma.cartItem.update({
          where: { id: existing.id },
          data: { qty: existing.qty + quantity },
        })
      : await prisma.cartItem.create({
          data: { userId: session.user.id, productId, courseId, qty: quantity },
        })

    return NextResponse.json({ item }, { status: 201 })
  } catch (err) {
    console.error('[POST /api/cart]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}

// ── DELETE /api/cart（清空）────────────────────────────────────────────────────
export async function DELETE() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 })
    }

    await prisma.cartItem.deleteMany({ where: { userId: session.user.id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/cart]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}
