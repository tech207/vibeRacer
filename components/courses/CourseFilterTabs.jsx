'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const TABS = [
  { key: 'all',      label: '全部' },
  { key: 'beginner', label: '入門' },
  { key: 'advanced', label: '進階' },
  { key: 'ai',       label: 'AI 應用' },
]

export default function CourseFilterTabs() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const current = searchParams.get('tab') ?? 'all'

  const handleTab = (key) => {
    const params = new URLSearchParams(searchParams.toString())
    if (key === 'all') params.delete('tab')
    else params.set('tab', key)
    router.replace(`/courses${params.size ? '?' + params.toString() : ''}`, { scroll: false })
  }

  return (
    <div className="flex items-center gap-1 p-1 bg-dark3 rounded-xl border border-white/5 w-fit">
      {TABS.map(({ key, label }) => {
        const active = current === key
        return (
          <button
            key={key}
            onClick={() => handleTab(key)}
            className={`px-5 py-2 rounded-lg font-space text-xs tracking-wider transition-all duration-200
                        ${active
                          ? 'bg-neon2 text-white shadow-[0_0_12px_rgba(255,45,120,0.3)]'
                          : 'text-[#E8E8F0]/40 hover:text-[#E8E8F0] hover:bg-white/5'
                        }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
