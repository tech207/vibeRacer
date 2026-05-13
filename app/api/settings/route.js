import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const config = await prisma.siteConfig.upsert({
    where:  { id: 'main' },
    update: {},
    create: { id: 'main' },
    select: { freeShippingThreshold: true, shippingFee: true },
  })
  return NextResponse.json(config)
}
