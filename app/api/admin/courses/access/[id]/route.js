import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function DELETE(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  try {
    await prisma.courseAccess.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '記錄不存在' }, { status: 404 })
    throw e
  }
}
