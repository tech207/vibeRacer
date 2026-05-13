'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'

const LABELS = {
  admin:     '儀表板',
  products:  '商品管理',
  orders:    '訂單管理',
  courses:   '課程管理',
  users:     '用戶管理',
  downloads: '資源管理',
  settings:  '設定',
  new:       '新增',
  edit:      '編輯',
  access:    '解鎖紀錄',
  admins:    '管理員',
}

function buildCrumbs(pathname) {
  const segments = pathname.split('/').filter(Boolean)
  const crumbs   = []
  let   path     = ''

  for (const seg of segments) {
    path += '/' + seg
    const label = LABELS[seg]
    if (label) {
      crumbs.push({ label, href: path })
    }
    // 動態 ID 段（cuid 等）不在 LABELS 中，自動略過
  }

  return crumbs
}

export default function AdminHeader({ userName, userEmail }) {
  const pathname = usePathname()
  const crumbs   = buildCrumbs(pathname)
  const current  = crumbs[crumbs.length - 1]

  return (
    <header className="flex items-center justify-between px-8 py-4 border-b border-white/5 bg-dark/60 backdrop-blur-sm sticky top-0 z-10">
      {/* ── Breadcrumbs ───────────────────────────────── */}
      <div className="flex items-center gap-1.5 min-w-0">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1
          return (
            <span key={crumb.href} className="flex items-center gap-1.5 min-w-0">
              {i > 0 && <span className="text-[#E8E8F0]/15 text-xs shrink-0">/</span>}
              {isLast ? (
                <span className="font-bebas text-xl tracking-widest text-[#E8E8F0] truncate">
                  {crumb.label}
                </span>
              ) : (
                <Link
                  href={crumb.href}
                  className="font-space text-xs text-[#E8E8F0]/30 hover:text-[#E8E8F0]/60 transition-colors truncate"
                >
                  {crumb.label}
                </Link>
              )}
            </span>
          )
        })}
      </div>

      {/* ── Admin identity ────────────────────────────── */}
      <div className="flex items-center gap-2 shrink-0 ml-4">
        <div className="w-7 h-7 rounded-full bg-neon/15 border border-neon/20 flex items-center justify-center">
          <span className="font-space text-[10px] text-neon font-bold uppercase">
            {(userName || userEmail || 'A')[0]}
          </span>
        </div>
        <span className="font-space text-xs text-[#E8E8F0]/40 hidden sm:block max-w-[160px] truncate">
          {userName || userEmail}
        </span>
      </div>
    </header>
  )
}
