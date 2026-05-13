import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const STATUS_LABEL = {
  PENDING: '待付款', PAID: '已付款', SHIPPING: '配送中', DONE: '已完成', CANCELLED: '已取消',
}

export async function GET(req) {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const q        = searchParams.get('q')?.trim()
  const status   = searchParams.get('status')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo   = searchParams.get('dateTo')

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

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      user:  { select: { name: true, email: true } },
      items: {
        include: {
          product: { select: { name: true } },
          course:  { select: { name: true } },
        },
      },
    },
  })

  const headers = [
    '訂單編號', '用戶 Email', '用戶名稱', '商品摘要',
    '金額(NT$)', '運費(NT$)', '狀態', '建立日期', '付款日期',
    '物流公司', '追蹤編號', '內部備註',
  ]

  const rows = orders.map((o) => {
    const summary = o.items
      .map((i) => `${i.product?.name ?? i.course?.name ?? '—'} x${i.qty}`)
      .join(' / ')
    return [
      o.id,
      o.user?.email  ?? '',
      o.user?.name   ?? '',
      summary,
      o.total,
      o.shipping,
      STATUS_LABEL[o.status] ?? o.status,
      o.createdAt.toISOString().slice(0, 10),
      o.paidAt ? o.paidAt.toISOString().slice(0, 10) : '',
      o.shippingCompany ?? '',
      o.trackingNumber  ?? '',
      o.adminNote       ?? '',
    ]
  })

  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\r\n')
  const BOM = '﻿'

  return new Response(BOM + csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  })
}
