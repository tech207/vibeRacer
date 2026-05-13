import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { unlockCourse } from '@/lib/course-access'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

const TRANSITIONS = {
  PENDING:   ['PAID', 'CANCELLED'],
  PAID:      ['SHIPPING', 'CANCELLED'],
  SHIPPING:  ['DONE'],
  DONE:      [],
  CANCELLED: [],
}

export async function GET(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user:  { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, images: true } },
          course:  { select: { id: true, name: true } },
        },
      },
    },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(order)
}

export async function PATCH(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const body = await req.json()

  const order = await prisma.order.findUnique({ where: { id }, select: { status: true, userId: true } })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const data = {}

  if (body.status !== undefined) {
    const allowed = TRANSITIONS[order.status] ?? []
    if (!allowed.includes(body.status)) {
      return NextResponse.json(
        { error: `無法從 ${order.status} 轉為 ${body.status}` },
        { status: 400 }
      )
    }
    data.status = body.status
    if (body.status === 'PAID') data.paidAt = new Date()
  }

  if (body.adminNote       !== undefined) data.adminNote       = body.adminNote
  if (body.shippingCompany !== undefined) data.shippingCompany = body.shippingCompany
  if (body.trackingNumber  !== undefined) data.trackingNumber  = body.trackingNumber

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: '無可更新的欄位' }, { status: 400 })
  }

  const updated = await prisma.order.update({ where: { id }, data })

  if (data.status === 'PAID') {
    const fullOrder = await prisma.order.findUnique({
      where: { id },
      select: {
        userId: true,
        items: {
          select: {
            courseId: true,
            product: { select: { courseId: true } },
          },
        },
      },
    })

    const courseIds = new Set()
    for (const item of fullOrder.items) {
      if (item.courseId) courseIds.add(item.courseId)
      if (item.product?.courseId) courseIds.add(item.product.courseId)
    }

    await Promise.all([...courseIds].map(cid => unlockCourse(fullOrder.userId, cid)))
  }

  return NextResponse.json(updated)
}
