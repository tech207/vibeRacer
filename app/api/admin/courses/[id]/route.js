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
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      _count:   { select: { access: true } },
      products: { select: { id: true, name: true, category: true, price: true } },
    },
  })
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(course)
}

export async function PUT(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const {
    name, slug, description, level, type, duration,
    price, thumbnail, videoUrl, isActive, linkedProductIds = [],
  } = body

  if (!name || !slug || !description || !level || !type || price == null) {
    return NextResponse.json({ error: '缺少必填欄位' }, { status: 400 })
  }

  try {
    const course = await prisma.course.update({
      where: { id },
      data: {
        name, slug, description, level, type,
        duration:  duration   || '',
        price:     Number(price),
        thumbnail: thumbnail  || null,
        videoUrl:  videoUrl   || null,
        isActive:  isActive !== false,
      },
    })

    // Sync product links:
    // 1. Remove this courseId from products no longer selected
    await prisma.product.updateMany({
      where: { courseId: id, id: { notIn: linkedProductIds } },
      data:  { courseId: null },
    })
    // 2. Set courseId for selected products
    if (linkedProductIds.length > 0) {
      await prisma.product.updateMany({
        where: { id: { in: linkedProductIds } },
        data:  { courseId: id },
      })
    }

    return NextResponse.json(course)
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Slug 已存在，請更換' }, { status: 409 })
    if (e.code === 'P2025') return NextResponse.json({ error: '課程不存在' }, { status: 404 })
    throw e
  }
}

export async function PATCH(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
  const body = await req.json()
  const allowed = ['isActive']
  const data = Object.fromEntries(
    Object.entries(body).filter(([k]) => allowed.includes(k))
  )
  if (!Object.keys(data).length) {
    return NextResponse.json({ error: '無可更新欄位' }, { status: 400 })
  }
  try {
    const course = await prisma.course.update({ where: { id }, data })
    return NextResponse.json(course)
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '課程不存在' }, { status: 404 })
    throw e
  }
}
