import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

export async function GET() {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const admins = await prisma.user.findMany({
    where:   { role: 'ADMIN' },
    select:  { id: true, name: true, email: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json(admins)
}

export async function POST(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { email, password, name } = await req.json()

  if (!email || !password) {
    return NextResponse.json({ error: 'Email 與密碼為必填' }, { status: 400 })
  }
  if (password.length < 8) {
    return NextResponse.json({ error: '密碼至少 8 個字元' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    if (existing.role === 'ADMIN') {
      return NextResponse.json({ error: '此 Email 已是管理員' }, { status: 409 })
    }
    // Existing user → promote to ADMIN
    const updated = await prisma.user.update({
      where:  { email },
      data:   { role: 'ADMIN' },
      select: { id: true, name: true, email: true, createdAt: true },
    })
    return NextResponse.json(updated, { status: 200 })
  }

  const hashed = await bcrypt.hash(password, 12)
  try {
    const admin = await prisma.user.create({
      data: {
        email,
        name:     name || null,
        password: hashed,
        role:     'ADMIN',
      },
      select: { id: true, name: true, email: true, createdAt: true },
    })
    return NextResponse.json(admin, { status: 201 })
  } catch (e) {
    if (e.code === 'P2002') return NextResponse.json({ error: 'Email 已存在' }, { status: 409 })
    throw e
  }
}
