'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

const TYPE_EMOJI = { '基礎課程': '🏎', '硬體控制': '⚙️', 'AI 應用': '🤖' }

export default function MemberCoursesPage() {
  const [accesses, setAccesses] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/member/courses')
      .then((r) => r.json())
      .then(setAccesses)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <nav className="flex items-center gap-2 font-space text-[11px] text-[#E8E8F0]/30 mb-8">
        <Link href="/member" className="hover:text-[#E8E8F0]/60 transition-colors">會員中心</Link>
        <span>/</span>
        <span className="text-[#E8E8F0]/60">我的課程</span>
      </nav>
      <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0] mb-8">我的課程</h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-neon border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !accesses?.length ? (
        <div className="rounded-2xl border border-white/5 bg-dark2 py-20 text-center">
          <p className="text-4xl mb-3">🎓</p>
          <p className="font-space text-sm text-[#E8E8F0]/30 mb-6">尚未解鎖任何課程</p>
          <Link href="/courses"
            className="px-6 py-2.5 bg-neon text-dark font-space text-xs font-bold rounded-xl hover:bg-neon/90 transition-colors">
            瀏覽課程
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {accesses.map(({ course, progress, lastWatchAt, unlockedAt }) => {
            const completed = progress === 100
            return (
              <div
                key={course.id}
                className={`relative rounded-2xl border bg-dark2 overflow-hidden flex flex-col transition-all duration-300
                  ${completed ? 'border-yellow/30 shadow-[0_0_20px_rgba(255,230,0,0.08)]' : 'border-white/5 hover:border-white/10'}`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-dark3">
                  {course.thumbnail ? (
                    <Image src={course.thumbnail} alt={course.name} fill sizes="400px" className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">
                      {TYPE_EMOJI[course.type] ?? '📚'}
                    </div>
                  )}
                  {/* Completed badge */}
                  {completed && (
                    <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-yellow flex items-center justify-center
                                    shadow-[0_0_12px_rgba(255,230,0,0.6)]">
                      <span className="text-dark font-bold text-sm">✓</span>
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-col flex-1 p-4 gap-3">
                  <h3 className="font-semibold text-sm text-[#E8E8F0] leading-snug">{course.name}</h3>

                  {/* Progress */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-space text-[10px]">
                      <span className="text-[#E8E8F0]/30">進度</span>
                      <span className={completed ? 'text-yellow' : 'text-neon'}>{progress}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${completed ? 'bg-yellow' : 'bg-neon'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Last watched */}
                  {lastWatchAt && (
                    <p className="font-space text-[10px] text-[#E8E8F0]/25">
                      最後觀看：{new Date(lastWatchAt).toLocaleDateString('zh-TW')}
                    </p>
                  )}

                  <Link
                    href={`/courses/${course.slug}`}
                    className={`w-full py-2.5 mt-auto rounded-xl text-center font-space text-xs font-bold tracking-wider transition-all block
                      ${completed
                        ? 'bg-yellow/10 text-yellow border border-yellow/30 hover:bg-yellow hover:text-dark'
                        : 'bg-neon/10 text-neon border border-neon/20 hover:bg-neon hover:text-dark'
                      }`}
                  >
                    {completed ? '複習課程' : '繼續學習 →'}
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
