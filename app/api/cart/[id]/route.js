import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function getOwnedItem(userId, id) {
  const item = await prisma.cartItem.findUnique({ where: { id } })
  if (!item || item.userId !== userId) return null
  return item
}

// ── PUT /api/cart/[id]（更新數量）──────────────────────────────────────────────
export async function PUT(req, { params }) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 })
    }

    const { qty } = await req.json()
    const quantity = Number(qty)
    if (!Number.isInteger(quantity) || quantity < 1) {
      return NextResponse.json({ error: '數量須為大於 0 的整數' }, { status: 400 })
    }

    const existing = await getOwnedItem(session.user.id, params.id)
    if (!existing) {
      return NextResponse.json({ error: '項目不存在' }, { status: 404 })
    }

    const item = await prisma.cartItem.update({
      where: { id: params.id },
      data: { qty: quantity },
    })

    return NextResponse.json({ item })
  } catch (err) {
    console.error('[PUT /api/cart/[id]]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}

// ── DELETE /api/cart/[id]（移除單項）──────────────────────────────────────────
export async function DELETE(req, { params }) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '請先登入' }, { status: 401 })
    }

    const existing = await getOwnedItem(session.user.id, params.id)
    if (!existing) {
      return NextResponse.json({ error: '項目不存在' }, { status: 404 })
    }

    await prisma.cartItem.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[DELETE /api/cart/[id]]', err)
    return NextResponse.json({ error: '伺服器錯誤' }, { status: 500 })
  }
}
