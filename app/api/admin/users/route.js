import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req) {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim()

  if (!q || q.length < 2) return NextResponse.json([])

  const users = await prisma.user.findMany({
    where: { email: { contains: q, mode: 'insensitive' } },
    select: { id: true, name: true, email: true },
    take: 8,
    orderBy: { email: 'asc' },
  })
  return NextResponse.json(users)
}
