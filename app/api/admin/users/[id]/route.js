import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function GET(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      orders: {
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: { select: { id: true, name: true, images: true } },
              course:  { select: { id: true, name: true } },
            },
          },
        },
      },
      courseAccess: {
        orderBy: { unlockedAt: 'desc' },
        include: { course: { select: { id: true, name: true } } },
      },
    },
  })

  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(user)
}

export async function PATCH(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const allowed = ['isActive', 'role']
  const data = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowed.includes(k))
  )

  if (!Object.keys(data).length) {
    return NextResponse.json({ error: '無可更新欄位' }, { status: 400 })
  }

  try {
    const user = await prisma.user.update({ where: { id }, data })
    return NextResponse.json(user)
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '用戶不存在' }, { status: 404 })
    throw e
  }
}
