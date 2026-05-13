import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

/**
 * API Route 保護工具
 *
 * 用法：
 *   const { session, error } = await requireAdmin()
 *   if (error) return error
 *   // session.user.id, session.user.role 可用
 */
export async function requireAdmin() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return {
      session: null,
      error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    }
  }
  return { session, error: null }
}
