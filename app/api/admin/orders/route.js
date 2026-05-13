import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

const ORDER_INCLUDE = {
  user:  { select: { name: true, email: true } },
  items: {
    include: {
      product: { select: { name: true, images: true } },
      course:  { select: { name: true } },
    },
  },
}

function buildWhere({ q, status, dateFrom, dateTo }) {
  const where = {}
  if (status) where.status = status
  if (q) {
    where.OR = [
      { id:   { contains: q, mode: 'insensitive' } },
      { user: { email: { contains: q, mode: 'insensitive' } } },
    ]
  }
  if (dateFrom || dateTo) {
    where.createdAt = {}
    if (dateFrom) where.createdAt.gte = new Date(dateFrom)
    if (dateTo)   where.createdAt.lte = new Date(dateTo + 'T23:59:59')
  }
  return where
}

export async function GET(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const q        = searchParams.get('q')?.trim()
  const status   = searchParams.get('status')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo   = searchParams.get('dateTo')

  const orders = await prisma.order.findMany({
    where:   buildWhere({ q, status, dateFrom, dateTo }),
    orderBy: { createdAt: 'desc' },
    include: ORDER_INCLUDE,
  })
  return NextResponse.json(orders)
}
