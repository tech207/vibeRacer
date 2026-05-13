'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const NAV = [
  { href: '/admin',           label: '儀表板',   icon: '📊' },
  { href: '/admin/products',  label: '商品管理', icon: '🛒' },
  { href: '/admin/orders',    label: '訂單管理', icon: '📦' },
  { href: '/admin/courses',   label: '課程管理', icon: '🎓' },
  { href: '/admin/users',     label: '用戶管理', icon: '👥' },
  { href: '/admin/downloads', label: '資源管理', icon: '⬇️' },
  { href: '/admin/settings',  label: '設定',     icon: '⚙️' },
]

export default function AdminSidebar({ user }) {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 flex flex-col bg-[#111118] border-r border-white/5 min-h-screen sticky top-0 h-screen overflow-y-auto">

      {/* ── Brand ────────────────────────────────────── */}
      <div className="px-5 py-5 border-b border-white/5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-neon/15 border border-neon/20 flex items-center justify-center">
            <span className="font-bebas text-xs text-neon leading-none">V</span>
          </div>
          <div>
            <p className="font-bebas text-base tracking-widest text-neon leading-none">VIBE RACER</p>
            <p className="font-space text-[8px] text-[#E8E8F0]/25 uppercase tracking-[0.2em] mt-0.5">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* ── Navigation ───────────────────────────────── */}
      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {NAV.map(({ href, label, icon }) => {
          const active = href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(href)

          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-space text-xs tracking-wider transition-all duration-150 relative ${
                active
                  ? 'bg-neon/8 text-neon'
                  : 'text-[#E8E8F0]/35 hover:text-[#E8E8F0]/70 hover:bg-[#1A1A24]'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-neon rounded-r-full" />
              )}
              <span className="text-sm leading-none">{icon}</span>
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>

      {/* ── User + Sign out ──────────────────────────── */}
      <div className="px-3 py-4 border-t border-white/5 space-y-2">
        {user && (
          <div className="px-3 py-2.5 rounded-xl bg-[#1A1A24]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-6 h-6 rounded-full bg-neon/15 border border-neon/20 flex items-center justify-center shrink-0">
                <span className="font-space text-[9px] text-neon font-bold uppercase">
                  {(user.name || user.email || 'A')[0]}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                {user.name && (
                  <p className="font-space text-[10px] text-[#E8E8F0]/60 truncate leading-none mb-0.5">{user.name}</p>
                )}
                <p className="font-space text-[9px] text-[#E8E8F0]/25 truncate leading-none">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 px-1">
          <Link
            href="/"
            className="flex-1 flex items-center gap-1.5 px-3 py-2 font-space text-[10px] text-[#E8E8F0]/25 hover:text-[#E8E8F0]/50 transition-colors rounded-lg hover:bg-[#1A1A24]"
          >
            <span>←</span>
            <span>前台</span>
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 font-space text-[10px] text-red-400/40 hover:text-red-400 border border-transparent hover:border-red-500/20 hover:bg-red-500/5 rounded-lg transition-all"
          >
            <span>登出</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
