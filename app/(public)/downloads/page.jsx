'use client'

import { useEffect, useState } from 'react'

const SECTIONS = [
  { key: 'software',  title: '軟體 & 驅動程式', icon: '💻' },
  { key: 'materials', title: '課程教材 PDF',     icon: '📚' },
  { key: 'manuals',   title: '產品使用手冊',     icon: '📋' },
]

const ACCESS_BADGE = {
  free:   { label: '免費',    cls: 'bg-neon/15 text-neon border-neon/20' },
  member: { label: '會員限定', cls: 'bg-yellow/15 text-yellow border-yellow/20' },
  course: { label: '課程解鎖', cls: 'bg-neon2/15 text-neon2 border-neon2/20' },
}

function DownloadCard({ item }) {
  const [state, setState] = useState('idle')
  const [hint, setHint] = useState('')
  const badge = ACCESS_BADGE[item.access]

  const handleDownload = async () => {
    if (!item.canDownload) {
      setHint(
        item.access === 'member'
          ? '請先登入帳號才能下載此資源。'
          : '解鎖任意課程後即可下載此資源。'
      )
      return
    }

    setState('loading')
    setHint('')
    try {
      const res = await fetch(`/api/downloads/${item.id}`)
      const data = await res.json()
      if (!res.ok) {
        const hints = { login: '請先登入帳號才能下載此資源。', course: '解鎖任意課程後即可下載此資源。' }
        setHint(hints[data.hint] ?? data.error ?? '下載失敗')
        setState('error')
        return
      }
      if (data.url && data.url !== '#') {
        window.open(data.url, '_blank', 'noopener noreferrer')
        setState('idle')
      } else {
        setHint('檔案即將上線，敬請期待！')
        setState('error')
      }
    } catch {
      setHint('下載失敗，請稍後再試。')
      setState('error')
    } finally {
      setTimeout(() => { setState('idle'); setHint('') }, 3500)
    }
  }

  return (
    <div className={`flex flex-col gap-3 rounded-2xl border bg-dark2 p-5 transition-all duration-200
      ${item.canDownload ? 'border-white/10 hover:border-white/20' : 'border-white/5 opacity-75'}`}>

      <div className="flex items-start gap-3">
        <span className="text-2xl shrink-0 mt-0.5">{item.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="mb-1">
            <span className={`font-space text-[9px] px-2 py-0.5 rounded border uppercase tracking-wider ${badge.cls}`}>
              {badge.label}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-[#E8E8F0] leading-snug">{item.name}</h3>
          <p className="font-space text-[10px] text-[#E8E8F0]/40 mt-1 leading-relaxed">{item.desc}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mt-auto">
        <span className="font-space text-[10px] text-[#E8E8F0]/25">{item.size}</span>
        <button
          onClick={handleDownload}
          disabled={state === 'loading'}
          className={`px-4 py-1.5 rounded-xl font-space text-[11px] font-bold tracking-wider border transition-all duration-200
            ${item.canDownload
              ? 'bg-neon/10 text-neon border-neon/30 hover:bg-neon hover:text-dark'
              : 'bg-white/5 text-[#E8E8F0]/25 border-white/10 hover:border-white/20 cursor-pointer'
            }
            ${state === 'loading' ? 'opacity-60 pointer-events-none' : ''}`}
        >
          {state === 'loading' ? (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
              下載中
            </span>
          ) : item.canDownload ? (
            '⬇ 下載'
          ) : (
            '🔒 鎖定'
          )}
        </button>
      </div>

      {hint && (
        <p className="font-space text-[10px] text-yellow/70 leading-relaxed border-t border-white/5 pt-3">
          {hint}
        </p>
      )}
    </div>
  )
}

export default function DownloadsPage() {
  const [items, setItems] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/downloads')
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* Hero */}
      <div className="mb-12 text-center">
        <p className="font-space text-[11px] text-neon2/60 uppercase tracking-[0.3em] mb-3">資源中心</p>
        <h1 className="font-bebas text-6xl md:text-7xl tracking-widest mb-4">
          DOWNLOAD{' '}
          <span className="text-neon">CENTER</span>
        </h1>
        <p className="text-[#E8E8F0]/50 text-sm max-w-md mx-auto">
          軟體工具、課程教材、產品手冊，一站式取得所有 Vibe Racer 資源。
        </p>
        <div className="flex items-center justify-center gap-4 mt-6 flex-wrap">
          {Object.entries(ACCESS_BADGE).map(([key, { label, cls }]) => (
            <span key={key} className={`font-space text-[9px] px-3 py-1 rounded-full border ${cls}`}>
              {label}
            </span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-neon border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-14">
          {SECTIONS.map(({ key, title, icon }) => {
            const sectionItems = (items ?? []).filter((i) => i.section === key)
            if (!sectionItems.length) return null
            return (
              <section key={key}>
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-2xl">{icon}</span>
                  <h2 className="font-bebas text-3xl tracking-widest text-[#E8E8F0]">{title}</h2>
                  <div className="flex-1 h-px bg-white/5" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {sectionItems.map((item) => (
                    <DownloadCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
