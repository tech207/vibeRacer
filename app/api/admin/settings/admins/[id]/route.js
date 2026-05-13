import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function DELETE(req, { params }) {
  const session = await adminGuard()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params

  if (id === session.user.id) {
    return NextResponse.json({ error: '不可移除自己的管理員權限' }, { status: 400 })
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data:  { role: 'USER' },
      select: { id: true, email: true },
    })
    return NextResponse.json({ ok: true, ...user })
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '用戶不存在' }, { status: 404 })
    throw e
  }
}
