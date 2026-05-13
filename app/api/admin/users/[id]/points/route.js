import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function PATCH(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const { delta, reason } = await req.json()

  if (typeof delta !== 'number' || !Number.isInteger(delta) || delta === 0) {
    return NextResponse.json({ error: 'delta 必須為非零整數' }, { status: 400 })
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: { points: { increment: delta } },
      select: { id: true, points: true },
    })

    if (user.points < 0) {
      // Roll back if result would be negative
      await prisma.user.update({
        where: { id },
        data: { points: { decrement: delta } },
      })
      return NextResponse.json({ error: '點數不足，無法扣除' }, { status: 422 })
    }

    return NextResponse.json({ ok: true, points: user.points })
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '用戶不存在' }, { status: 404 })
    throw e
  }
}
