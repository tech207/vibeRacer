'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useCartStore } from '@/lib/stores/cartStore'

const NAV_LINKS = [
  { href: '/',          label: '首頁' },
  { href: '/about',     label: '關於' },
  { href: '/shop',      label: '商城' },
  { href: '/courses',   label: '課程' },
  { href: '/downloads', label: '下載' },
  { href: '/member',    label: '會員' },
]

export default function Navbar() {
  const pathname = usePathname()
  const getItemCount = useCartStore((s) => s.getItemCount)

  // Avoid SSR hydration mismatch for localStorage-backed store
  const [cartCount, setCartCount] = useState(0)
  useEffect(() => {
    setCartCount(getItemCount())
  }, [getItemCount])

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-[70px] flex items-center px-6
                 bg-dark/60 backdrop-blur-md border-b border-white/5"
    >
      {/* Logo */}
      <Link
        href="/"
        className="font-bebas text-2xl tracking-widest text-neon shrink-0 mr-10"
      >
        VIBE RACER
      </Link>

      {/* Center nav */}
      <nav className="flex items-center gap-7 flex-1">
        {NAV_LINKS.map(({ href, label }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={`text-sm transition-colors pb-0.5 border-b-2 ${
                active
                  ? 'text-neon border-neon'
                  : 'text-[#E8E8F0]/60 border-transparent hover:text-[#E8E8F0]'
              }`}
            >
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Right: cart + login */}
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href="/cart"
          className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
          aria-label="購物車"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
          </svg>
          {cartCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center
                             rounded-full bg-neon2 text-white text-[10px] font-bold px-1">
              {cartCount > 99 ? '99+' : cartCount}
            </span>
          )}
        </Link>

        <Link
          href="/member"
          className="text-sm px-4 py-1.5 rounded-lg border border-neon/50 text-neon
                     hover:bg-neon/10 transition-colors font-medium"
        >
          登入
        </Link>
      </div>
    </header>
  )
}
