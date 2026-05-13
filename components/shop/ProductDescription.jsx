'use client'

import { useState } from 'react'

export default function ProductDescription({ text }) {
  const [expanded, setExpanded] = useState(false)
  const isLong = text.length > 120

  return (
    <div>
      <div className="h-px bg-white/5 mb-4" />
      <h3 className="font-space text-[11px] text-[#E8E8F0]/40 uppercase tracking-widest mb-3">
        商品描述
      </h3>
      <div
        className={`text-sm text-[#E8E8F0]/70 leading-relaxed transition-all duration-300 overflow-hidden
                    ${!expanded && isLong ? 'max-h-[60px]' : 'max-h-[500px]'}`}
      >
        {text}
      </div>
      {isLong && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 font-space text-xs text-neon/60 hover:text-neon transition-colors"
        >
          {expanded ? '收合 ↑' : '展開全文 ↓'}
        </button>
      )}
    </div>
  )
}
