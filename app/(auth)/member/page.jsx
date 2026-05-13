'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

const TIER_STYLES = {
  Gold:   'bg-yellow/15 text-yellow border-yellow/30',
  Silver: 'bg-white/10 text-white/70 border-white/20',
  Bronze: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
}

const STATUS_STYLES = {
  PENDING:   'bg-white/5 text-[#E8E8F0]/40',
  PAID:      'bg-yellow/15 text-yellow',
  SHIPPING:  'bg-blue-500/15 text-blue-400',
  DONE:      'bg-neon/15 text-neon',
  CANCELLED: 'bg-red-500/15 text-red-400',
}

const STATUS_LABEL = {
  PENDING: '待付款', PAID: '已付款', SHIPPING: '配送中', DONE: '已完成', CANCELLED: '已取消',
}

function Avatar({ name, image, size = 'lg' }) {
  const dim = size === 'lg' ? 'w-20 h-20 text-2xl' : 'w-10 h-10 text-sm'
  if (image) return (
    <div className={`${dim} rounded-full overflow-hidden shrink-0`}>
      <Image src={image} alt={name ?? ''} width={80} height={80} className="object-cover w-full h-full" />
    </div>
  )
  const initial = (name ?? '?')[0].toUpperCase()
  return (
    <div className={`${dim} rounded-full bg-neon2/20 border border-neon2/30 flex items-center justify-center font-bebas tracking-widest text-neon2 shrink-0`}>
      {initial}
    </div>
  )
}

export default function MemberPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/member')
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="max-w-7xl mx-auto px-6 py-20 flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-neon border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!data?.user) return null

  const { user, stats, recentOrders, activeCourses } = data

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0] mb-8">會員中心</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">

        {/* ── Left: Profile Card ── */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-dark2 p-6">
            <div className="flex flex-col items-center text-center gap-3">
              <Avatar name={user.name} image={user.image} />
              <div>
                <p className="font-semibold text-[#E8E8F0] text-lg">{user.name ?? '未設定名稱'}</p>
                <p className="font-space text-xs text-[#E8E8F0]/40 mt-0.5">{user.email}</p>
              </div>
              <span className={`font-space text-[10px] px-3 py-1 rounded-full border ${TIER_STYLES[user.tier] ?? TIER_STYLES.Bronze}`}>
                {user.tier} 會員
              </span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              {[
                { label: '已購課程', value: stats.totalCourses, color: 'text-neon' },
                { label: '訂單數', value: stats.totalOrders, color: 'text-neon2' },
                { label: '平均完成度', value: `${stats.avgProgress}%`, color: 'text-yellow' },
                { label: '點數', value: stats.points.toLocaleString(), color: 'text-blue-400' },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl bg-dark3 border border-white/5 p-3 text-center">
                  <p className={`font-bebas text-2xl tracking-widest ${color}`}>{value}</p>
                  <p className="font-space text-[9px] text-[#E8E8F0]/30 mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Nav links */}
          <div className="rounded-2xl border border-white/10 bg-dark2 overflow-hidden">
            {[
              { href: '/member', label: '儀表板', icon: '📊' },
              { href: '/member/orders', label: '訂單記錄', icon: '📦' },
              { href: '/member/courses', label: '我的課程', icon: '🎓' },
            ].map(({ href, label, icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-5 py-3.5 font-space text-xs text-[#E8E8F0]/50 hover:text-[#E8E8F0] hover:bg-white/5 transition-all border-b border-white/5 last:border-0"
              >
                <span>{icon}</span>
                <span>{label}</span>
                <svg className="w-3 h-3 ml-auto opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Right: Dashboard ── */}
        <div className="space-y-8">

          {/* Recent orders */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">最近訂單</h2>
              <Link href="/member/orders" className="font-space text-xs text-neon/60 hover:text-neon transition-colors">
                查看全部 →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="rounded-2xl border border-white/5 bg-dark2 py-12 text-center">
                <p className="text-3xl mb-2">📦</p>
                <p className="font-space text-xs text-[#E8E8F0]/30">尚無訂單記錄</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((order) => {
                  const names = order.items.map((i) => i.product?.name ?? i.course?.name ?? '').filter(Boolean)
                  return (
                    <div key={order.id} className="flex items-center gap-4 rounded-2xl border border-white/5 bg-dark2 p-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-space text-[10px] text-[#E8E8F0]/30">
                            #{order.id.slice(-8).toUpperCase()}
                          </p>
                          <span className={`font-space text-[9px] px-2 py-0.5 rounded uppercase ${STATUS_STYLES[order.status]}`}>
                            {STATUS_LABEL[order.status]}
                          </span>
                        </div>
                        <p className="text-sm text-[#E8E8F0]/70 truncate">{names.join('、') || '—'}</p>
                        <p className="font-space text-[10px] text-[#E8E8F0]/30 mt-1">
                          {new Date(order.createdAt).toLocaleDateString('zh-TW')}
                        </p>
                      </div>
                      <p className="font-bebas text-xl tracking-widest text-neon2 shrink-0">
                        NT${order.total.toLocaleString()}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Active courses */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">進行中課程</h2>
              <Link href="/member/courses" className="font-space text-xs text-neon/60 hover:text-neon transition-colors">
                查看全部 →
              </Link>
            </div>

            {activeCourses.length === 0 ? (
              <div className="rounded-2xl border border-white/5 bg-dark2 py-12 text-center">
                <p className="text-3xl mb-2">🎓</p>
                <p className="font-space text-xs text-[#E8E8F0]/30">尚未解鎖課程</p>
                <Link href="/courses" className="inline-block mt-4 font-space text-xs text-neon/60 hover:text-neon transition-colors">
                  瀏覽課程 →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeCourses.map(({ course, progress, lastWatchAt }) => (
                  <div key={course.id} className="rounded-2xl border border-white/5 bg-dark2 overflow-hidden">
                    <div className="relative aspect-video bg-dark3">
                      {course.thumbnail ? (
                        <Image src={course.thumbnail} alt={course.name} fill sizes="400px" className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl">
                          {course.type === 'AI 應用' ? '🤖' : course.type === '硬體控制' ? '⚙️' : '🏎'}
                        </div>
                      )}
                    </div>
                    <div className="p-4 space-y-2.5">
                      <p className="text-sm font-medium text-[#E8E8F0] leading-snug">{course.name}</p>
                      <div className="space-y-1">
                        <div className="flex justify-between font-space text-[10px] text-[#E8E8F0]/30">
                          <span>進度</span>
                          <span className="text-neon">{progress}%</span>
                        </div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full bg-neon rounded-full transition-all" style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      {lastWatchAt && (
                        <p className="font-space text-[10px] text-[#E8E8F0]/25">
                          最後觀看：{new Date(lastWatchAt).toLocaleDateString('zh-TW')}
                        </p>
                      )}
                      <Link
                        href={`/courses/${course.slug}`}
                        className="w-full py-2 rounded-xl text-center font-space text-xs font-bold tracking-wider
                                   bg-neon/10 text-neon border border-neon/20 hover:bg-neon hover:text-dark
                                   transition-all block"
                      >
                        繼續學習 →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
