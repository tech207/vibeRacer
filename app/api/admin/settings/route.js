import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function GET() {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const config = await prisma.siteConfig.upsert({
    where:  { id: 'main' },
    update: {},
    create: { id: 'main' },
  })
  return NextResponse.json(config)
}

export async function PATCH(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const allowed = [
    'siteName', 'marqueeText',
    'freeShippingThreshold', 'shippingFee',
    'notificationEmail', 'notifyNewOrder', 'notifyLowStock',
  ]
  const data = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowed.includes(k))
  )

  if ('freeShippingThreshold' in data) data.freeShippingThreshold = Number(data.freeShippingThreshold)
  if ('shippingFee' in data)           data.shippingFee           = Number(data.shippingFee)

  const config = await prisma.siteConfig.upsert({
    where:  { id: 'main' },
    update: data,
    create: { id: 'main', ...data },
  })
  return NextResponse.json(config)
}
