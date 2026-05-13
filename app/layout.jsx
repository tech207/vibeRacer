import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import CartSync from '@/components/cart/CartSync'

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? 'https://viberacer.tw'),
  title: {
    default: 'VIBE RACER',
    template: '%s | VIBE RACER',
  },
  description:
    '台灣頂級遙控賽車商城，結合 Vibe Coding 課程，讓你邊玩邊學程式設計。精選 RC 賽車、漂移車、攀爬車，以及 AI 應用和硬體控制課程。',
  openGraph: {
    siteName: 'VIBE RACER',
    locale: 'zh_TW',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'VIBE RACER' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="zh-TW">
      <body className="bg-[#0A0A0F] text-[#E8E8F0] min-h-screen flex flex-col">
        <Navbar />
        <CartSync />
        <main className="flex-1 pt-[70px]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
