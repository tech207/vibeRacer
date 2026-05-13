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
  const q          = searchParams.get('q')?.trim()
  const type       = searchParams.get('type')
  const permission = searchParams.get('permission')
  const status     = searchParams.get('status')

  const where = {}
  if (q)          where.name       = { contains: q, mode: 'insensitive' }
  if (type)       where.type       = type
  if (permission) where.permission = permission
  if (status === 'active')   where.isActive = true
  if (status === 'inactive') where.isActive = false

  const downloads = await prisma.download.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { course: { select: { id: true, name: true } } },
  })
  return NextResponse.json(downloads)
}

export async function POST(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const {
    name, description, type, permission,
    courseId, fileUrl, externalUrl, fileSize,
    icon, isActive,
  } = body

  if (!name || !description || !type || !permission) {
    return NextResponse.json({ error: '缺少必填欄位' }, { status: 400 })
  }
  if (permission === 'COURSE_UNLOCK' && !courseId) {
    return NextResponse.json({ error: '課程解鎖權限需選擇關聯課程' }, { status: 400 })
  }

  const download = await prisma.download.create({
    data: {
      name,
      description,
      type,
      permission,
      courseId:   courseId   || null,
      fileUrl:    fileUrl    || null,
      externalUrl: externalUrl || null,
      fileSize:   fileSize   || null,
      icon:       icon       || null,
      isActive:   isActive !== false,
    },
    include: { course: { select: { id: true, name: true } } },
  })
  return NextResponse.json(download, { status: 201 })
}
