'use client'

import Image from 'next/image'
import { useState } from 'react'

export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0)

  if (!images.length) {
    return (
      <div className="aspect-square bg-dark3 rounded-2xl flex items-center justify-center text-6xl">
        🏎
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main image */}
      <div className="relative aspect-square bg-dark3 rounded-2xl overflow-hidden border border-white/5">
        <Image
          src={images[active]}
          alt={name}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-3">
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all
                          ${i === active
                            ? 'border-neon shadow-[0_0_10px_rgba(0,255,178,0.3)]'
                            : 'border-white/10 hover:border-white/30 opacity-60 hover:opacity-100'
                          }`}
            >
              <Image src={src} alt={`${name} ${i + 1}`} fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
