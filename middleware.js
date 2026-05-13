import NextAuth from 'next-auth'
import { authConfig } from './auth.config'
import { NextResponse } from 'next/server'

// Edge-safe：只用 authConfig（不含 pg / prisma / bcrypt）
const { auth } = NextAuth(authConfig)

const MEMBER_PATHS = ['/cart', '/checkout', '/member']
const ADMIN_PATHS  = ['/admin']

export default auth((req) => {
  const { pathname } = req.nextUrl

  // ── /admin/* ──────────────────────────────────────────────
  const isAdmin = ADMIN_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  )
  if (isAdmin) {
    if (!req.auth) {
      const url = new URL('/login', req.url)
      url.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(url)
    }
    if (req.auth.user?.role !== 'ADMIN') {
      const url = new URL('/', req.url)
      url.searchParams.set('error', 'forbidden')
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  // ── 一般會員路由 ──────────────────────────────────────────
  const isMember = MEMBER_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  )
  if (isMember && !req.auth) {
    const url = new URL('/login', req.url)
    url.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
