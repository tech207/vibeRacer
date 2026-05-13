import Link from 'next/link'

const COLUMNS = [
  {
    title: null,
    brand: true,
  },
  {
    title: '商城',
    links: [
      { href: '/shop?category=car',       label: '電動遙控車' },
      { href: '/shop?category=drift',     label: '漂移車' },
      { href: '/shop?category=crawler',   label: '攀爬車' },
      { href: '/shop?category=accessory', label: '配件' },
    ],
  },
  {
    title: '課程',
    links: [
      { href: '/courses?level=beginner', label: '入門課程' },
      { href: '/courses?type=hardware',  label: '硬體控制' },
      { href: '/courses?type=ai',        label: 'AI 應用' },
    ],
  },
  {
    title: '下載專區',
    links: [
      { href: '/downloads', label: '說明書' },
      { href: '/downloads', label: '韌體更新' },
      { href: '/downloads', label: '軟體工具' },
    ],
  },
  {
    title: '關於我們',
    links: [
      { href: '/about',   label: '品牌故事' },
      { href: '/about',   label: '聯絡我們' },
      { href: '/about',   label: '服務條款' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-dark2 border-t border-white/5 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-10">
        {COLUMNS.map((col, i) =>
          col.brand ? (
            <div key={i}>
              <p className="font-bebas text-2xl tracking-widest text-neon mb-3">VIBE RACER</p>
              <p className="text-sm text-[#E8E8F0]/50 leading-relaxed">
                台灣 RC 遙控車愛好者的聚集地。<br />
                玩出速度、玩出樂趣。
              </p>
            </div>
          ) : (
            <div key={i}>
              <p className="text-xs font-semibold text-[#E8E8F0]/40 uppercase tracking-widest mb-4">
                {col.title}
              </p>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-[#E8E8F0]/60 hover:text-[#E8E8F0] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )
        )}
      </div>

      {/* Copyright bar */}
      <div className="border-t border-white/5 px-6 py-4 text-center text-xs text-[#E8E8F0]/30">
        © 2025 VIBE RACER. Built with ⚡ in Taiwan
      </div>
    </footer>
  )
}
