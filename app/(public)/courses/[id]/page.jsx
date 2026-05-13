import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { checkCourseAccess } from '@/lib/course-access'
import ChapterList from '@/components/courses/ChapterList'

const LEVEL_STYLES = {
  '入門': 'bg-neon/15 text-neon',
  '初級': 'bg-blue-500/15 text-blue-400',
  '中級': 'bg-yellow/15 text-yellow',
  '進階': 'bg-neon2/15 text-neon2',
}
const TYPE_STYLES = {
  '基礎課程': 'bg-white/5 text-[#E8E8F0]/50',
  '硬體控制': 'bg-orange-500/15 text-orange-400',
  'AI 應用':  'bg-purple-500/15 text-purple-400',
}

export async function generateMetadata({ params }) {
  const { id } = await params
  const course = await prisma.course.findFirst({
    where: { OR: [{ id }, { slug: id }], isActive: true },
    select: { name: true, description: true, thumbnail: true },
  })
  if (!course) return {}
  return {
    title: course.name,
    description: course.description.slice(0, 120),
    openGraph: {
      images: course.thumbnail ? [{ url: course.thumbnail, alt: course.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

export default async function CourseDetailPage({ params }) {
  const { id } = await params

  const [session, course] = await Promise.all([
    auth(),
    prisma.course.findFirst({
      where: { OR: [{ id }, { slug: id }], isActive: true },
      include: {
        products: {
          where: { isActive: true },
          select: { id: true, name: true, slug: true, price: true, images: true },
        },
      },
    }),
  ])

  if (!course) notFound()

  const userId = session?.user?.id
  const access = await checkCourseAccess(userId, course.id)
  const unlocked = !!access
  const isLoggedIn = !!session?.user

  const chapters = Array.isArray(course.chapters) ? course.chapters : []

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 font-space text-[11px] text-[#E8E8F0]/30 mb-8">
        <Link href="/courses" className="hover:text-[#E8E8F0]/60 transition-colors">課程</Link>
        <span>/</span>
        <span className="text-[#E8E8F0]/60">{course.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10">

        {/* ── Left: Course Info ── */}
        <div className="space-y-8">

          {/* Thumbnail */}
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-dark3">
            {course.thumbnail ? (
              <Image
                src={course.thumbnail}
                alt={course.name}
                fill
                sizes="(max-width: 1024px) 100vw, 70vw"
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-7xl select-none">
                {course.type === 'AI 應用' ? '🤖' : course.type === '硬體控制' ? '⚙️' : '🏎'}
              </div>
            )}

            {/* Lock overlay */}
            {!unlocked && (
              <div className="absolute inset-0 bg-dark/70 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                  <svg className="w-7 h-7 text-[#E8E8F0]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                </div>
                <p className="font-space text-xs text-[#E8E8F0]/50">解鎖後即可觀看課程影片</p>
              </div>
            )}

            {/* Unlocked play button */}
            {unlocked && course.videoUrl && (
              <a
                href={course.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 flex items-center justify-center bg-dark/40 opacity-0 hover:opacity-100 transition-opacity duration-300"
              >
                <div className="w-16 h-16 rounded-full bg-neon/90 flex items-center justify-center shadow-[0_0_30px_rgba(0,255,178,0.6)]">
                  <svg className="w-7 h-7 text-dark ml-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </a>
            )}
          </div>

          {/* Title + badges */}
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <span className={`font-space text-[10px] px-2 py-0.5 rounded uppercase tracking-wider
                ${LEVEL_STYLES[course.level] ?? 'bg-white/5 text-[#E8E8F0]/40'}`}>
                {course.level}
              </span>
              <span className={`font-space text-[10px] px-2 py-0.5 rounded uppercase tracking-wider
                ${TYPE_STYLES[course.type] ?? 'bg-white/5 text-[#E8E8F0]/40'}`}>
                {course.type}
              </span>
            </div>
            <h1 className="font-bebas text-4xl md:text-5xl tracking-widest text-[#E8E8F0] mb-3">
              {course.name}
            </h1>
            <p className="text-[#E8E8F0]/50 text-sm leading-relaxed">
              {course.description}
            </p>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-6 flex-wrap py-4 border-y border-white/5">
            <div className="flex items-center gap-2 text-sm text-[#E8E8F0]/50 font-space">
              <span className="text-base">⏱</span>
              <span>{course.duration}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#E8E8F0]/50 font-space">
              <span className="text-base">📚</span>
              <span>{chapters.length > 0 ? `${chapters.length} 章節` : '多單元'}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[#E8E8F0]/50 font-space">
              <span className="text-base">♾️</span>
              <span>終身存取</span>
            </div>
            {unlocked && access && (
              <div className="flex items-center gap-2 text-sm text-neon font-space ml-auto">
                <span>✓</span>
                <span>已解鎖 · 進度 {access.progress}%</span>
              </div>
            )}
          </div>

          {/* Bundled products */}
          {course.products.length > 0 && (
            <div className="rounded-2xl border border-yellow/20 bg-yellow/5 p-5">
              <p className="font-space text-xs text-yellow/80 mb-3 tracking-wider uppercase">
                🛒 購買以下套組可一次解鎖本課程
              </p>
              <div className="flex flex-wrap gap-3">
                {course.products.map((p) => {
                  const img = Array.isArray(p.images) ? p.images[0] : null
                  return (
                    <Link
                      key={p.id}
                      href={`/shop/${p.slug}`}
                      className="flex items-center gap-2 px-3 py-2 bg-dark2 rounded-xl border border-white/10
                                 hover:border-yellow/40 transition-colors group"
                    >
                      {img && (
                        <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
                          <Image src={img} alt={p.name} width={32} height={32} className="object-cover w-full h-full" />
                        </div>
                      )}
                      <div>
                        <p className="font-space text-[10px] text-[#E8E8F0]/70 group-hover:text-[#E8E8F0] transition-colors">
                          {p.name}
                        </p>
                        <p className="font-space text-[9px] text-yellow/60">
                          NT${p.price.toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* Chapter list (unlocked only) */}
          {unlocked && chapters.length > 0 && (
            <div>
              <h2 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-4">
                課程章節
              </h2>
              <ChapterList
                chapters={chapters}
                courseId={course.slug ?? course.id}
                initialProgress={access?.progress ?? 0}
              />
            </div>
          )}
        </div>

        {/* ── Right: Sticky Sidebar ── */}
        <div className="lg:sticky lg:top-24 h-fit">
          <div className="rounded-2xl border border-white/10 bg-dark2 overflow-hidden">

            {/* Price */}
            <div className="p-6 border-b border-white/5">
              {unlocked ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-neon flex items-center justify-center
                                  shadow-[0_0_20px_rgba(0,255,178,0.5)]">
                    <span className="text-dark font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <p className="font-bebas text-2xl tracking-widest text-neon">已解鎖</p>
                    <p className="font-space text-[10px] text-[#E8E8F0]/30">終身存取權</p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="font-bebas text-4xl tracking-widest text-[#E8E8F0] mb-0.5">
                    NT${course.price.toLocaleString()}
                  </p>
                  <p className="font-space text-[10px] text-[#E8E8F0]/30">含終身存取 + 課程更新</p>
                </div>
              )}
            </div>

            {/* CTA */}
            <div className="p-6 space-y-3">
              {unlocked ? (
                <>
                  {course.videoUrl ? (
                    <a
                      href={course.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 rounded-xl text-center font-space text-xs font-bold
                                 tracking-wider bg-neon text-dark hover:bg-neon/90
                                 transition-colors flex items-center justify-center gap-2"
                    >
                      ▶ 開始觀看
                    </a>
                  ) : (
                    <div className="w-full py-3 rounded-xl text-center font-space text-xs
                                    bg-neon/10 text-neon border border-neon/20">
                      ▶ 影片即將上線
                    </div>
                  )}
                  <div className="flex justify-between font-space text-[10px] text-[#E8E8F0]/30 pt-1">
                    <span>學習進度</span>
                    <span className="text-neon">{access?.progress ?? 0}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-neon rounded-full"
                      style={{ width: `${access?.progress ?? 0}%` }}
                    />
                  </div>
                </>
              ) : isLoggedIn ? (
                <>
                  <Link
                    href={`/shop?courseId=${course.id}`}
                    className="w-full py-3 rounded-xl text-center font-space text-xs font-bold
                               tracking-wider bg-neon2 text-white hover:bg-neon2/90
                               transition-colors block"
                  >
                    🔒 購買解鎖 NT${course.price.toLocaleString()}
                  </Link>
                  {course.products.length > 0 && (
                    <p className="font-space text-[10px] text-[#E8E8F0]/30 text-center">
                      或購買套組一起解鎖 ↑
                    </p>
                  )}
                </>
              ) : (
                <>
                  <Link
                    href="/register"
                    className="w-full py-3 rounded-xl text-center font-space text-xs font-bold
                               tracking-wider bg-neon text-dark hover:bg-neon/90 transition-colors block"
                  >
                    免費註冊
                  </Link>
                  <Link
                    href="/login"
                    className="w-full py-2.5 rounded-xl text-center font-space text-xs
                               tracking-wider border border-white/10 text-[#E8E8F0]/40
                               hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors block"
                  >
                    已有帳號？登入
                  </Link>
                </>
              )}
            </div>

            {/* Info list */}
            <div className="px-6 pb-6 space-y-2">
              {[
                ['📦', '立即解鎖，永久存取'],
                ['📱', '電腦、手機皆可學習'],
                ['🏆', '完課取得結業證書'],
                ['💬', '社群問答支援'],
              ].map(([icon, text]) => (
                <div key={text} className="flex items-center gap-2.5 text-xs text-[#E8E8F0]/30 font-space">
                  <span>{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
