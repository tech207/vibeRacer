'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ChapterList({ chapters, courseId, initialProgress }) {
  const router = useRouter()
  const total = chapters.length
  const [progress, setProgress] = useState(initialProgress ?? 0)
  const [loading, setLoading] = useState(null)

  const completedCount = Math.round((progress / 100) * total)

  const handleToggle = async (chapterIndex) => {
    const newCompleted =
      chapterIndex < completedCount ? chapterIndex : chapterIndex + 1
    const newProgress = Math.round((newCompleted / total) * 100)

    setLoading(chapterIndex)
    try {
      const res = await fetch(`/api/courses/${courseId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: newProgress }),
      })
      if (res.ok) {
        setProgress(newProgress)
        router.refresh()
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-3">
      {/* Progress summary */}
      <div className="flex items-center justify-between mb-4">
        <p className="font-space text-xs text-[#E8E8F0]/40">
          已完成 {completedCount} / {total} 章節
        </p>
        <span className="font-space text-xs text-neon">{progress}%</span>
      </div>
      <div className="h-1 rounded-full bg-white/10 mb-6 overflow-hidden">
        <div
          className="h-full bg-neon rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {chapters.map((ch, i) => {
        const done = i < completedCount
        return (
          <button
            key={ch.id ?? i}
            onClick={() => handleToggle(i)}
            disabled={loading !== null}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all duration-200
              ${done
                ? 'border-neon/20 bg-neon/5 hover:border-neon/40'
                : 'border-white/5 bg-dark3 hover:border-white/15'
              }`}
          >
            {/* Index / checkmark */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-space text-xs font-bold transition-all
              ${done
                ? 'bg-neon text-dark shadow-[0_0_10px_rgba(0,255,178,0.4)]'
                : 'bg-white/5 text-[#E8E8F0]/30 border border-white/10'
              }`}>
              {loading === i ? (
                <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
              ) : done ? (
                '✓'
              ) : (
                i + 1
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${done ? 'text-[#E8E8F0]' : 'text-[#E8E8F0]/60'}`}>
                {ch.title}
              </p>
              {ch.duration && (
                <p className="font-space text-[10px] text-[#E8E8F0]/30 mt-0.5">
                  ⏱ {ch.duration}
                </p>
              )}
            </div>

            <span className={`font-space text-[10px] shrink-0 ${done ? 'text-neon/60' : 'text-[#E8E8F0]/20'}`}>
              {done ? '已完成' : '點擊完成'}
            </span>
          </button>
        )
      })}
    </div>
  )
}
