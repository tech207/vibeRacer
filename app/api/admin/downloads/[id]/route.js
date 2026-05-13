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
  const download = await prisma.download.findUnique({
    where: { id },
    include: { course: { select: { id: true, name: true } } },
  })
  if (!download) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(download)
}

export async function PUT(req, { params }) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { id } = await params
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

  try {
    const download = await prisma.download.update({
      where: { id },
      data: {
        name,
        description,
        type,
        permission,
        courseId:    permission === 'COURSE_UNLOCK' ? (courseId || null) : null,
        fileUrl:     fileUrl    || null,
        externalUrl: externalUrl || null,
        fileSize:    fileSize   || null,
        icon:        icon       || null,
        isActive:    isActive !== false,
      },
      include: { course: { select: { id: true, name: true } } },
    })
    return NextResponse.json(download)
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '資源不存在' }, { status: 404 })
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
    const download = await prisma.download.update({ where: { id }, data })
    return NextResponse.json(download)
  } catch (e) {
    if (e.code === 'P2025') return NextResponse.json({ error: '資源不存在' }, { status: 404 })
    throw e
  }
}
