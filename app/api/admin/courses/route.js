import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function GET(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const q      = searchParams.get('q')?.trim()
  const status = searchParams.get('status')

  const where = {}
  if (q) where.name = { contains: q, mode: 'insensitive' }
  if (status === 'active')   where.isActive = true
  if (status === 'inactive') where.isActive = false

  const courses = await prisma.course.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count:   { select: { access: true } },
      products: { select: { id: true, name: true } },
    },
  })
  return NextResponse.json(courses)
}

export async function POST(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const {
    name, slug, description, level, type, duration,
    price, thumbnail, videoUrl, isActive, linkedProductIds = [],
  } = body

  if (!name || !slug || !description || !level || !type || price == null) {
    return NextResponse.json({ error: '缺少必填欄位' }, { status: 400 })
  }

  try {
    const course = await prisma.course.create({
      data: {
        name, slug, description, level, type,
        duration:  duration   || '',
        price:     Number(price),
        thumbnail: thumbnail  || null,
        videoUrl:  videoUrl   || null,
        isActive:  isActive !== false,
      },
    })

    // Link products → this course
    if (linkedProductIds.length > 0) {
      await prisma.product.updateMany({
        where: { id: { in: linkedProductIds } },
        data:  { courseId: course.id },
      })
    }

    return NextResponse.json(course, { status: 201 })
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Slug 已存在，請更換' }, { status: 409 })
    throw e
  }
}
