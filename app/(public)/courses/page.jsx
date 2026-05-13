import { Suspense } from 'react'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import CourseCard from '@/components/courses/CourseCard'
import CourseFilterTabs from '@/components/courses/CourseFilterTabs'

export const metadata = { title: '課程 | Vibe Racer' }

// ── Tab → Prisma filter map ───────────────────────────────────────────────────
function buildWhere(tab) {
  const base = { isActive: true }
  switch (tab) {
    case 'beginner': return { ...base, level: { in: ['入門', '初級'] } }
    case 'advanced': return { ...base, level: { in: ['中級', '進階'] } }
    case 'ai':       return { ...base, type: 'AI 應用' }
    default:         return base
  }
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function CoursesPage({ searchParams }) {
  const tab = searchParams?.tab ?? 'all'

  const [session, courses] = await Promise.all([
    auth(),
    prisma.course.findMany({
      where: buildWhere(tab),
      orderBy: [{ type: 'asc' }, { price: 'asc' }],
    }),
  ])

  // Fetch unlocked courses if logged in
  const unlockedMap = {}   // { courseId: progress }
  if (session?.user?.id) {
    const accesses = await prisma.courseAccess.findMany({
      where: { userId: session.user.id },
      select: { courseId: true, progress: true },
    })
    accesses.forEach(({ courseId, progress }) => {
      unlockedMap[courseId] = progress
    })
  }

  const isLoggedIn = !!session?.user

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* ── Hero ── */}
      <div className="mb-12 text-center">
        <p className="font-space text-[11px] text-neon2/60 uppercase tracking-[0.3em] mb-3">
          線上學習平台
        </p>
        <h1 className="font-bebas text-6xl md:text-7xl tracking-widest mb-4">
          VIBE{' '}
          <span className="text-neon2">CODING</span>{' '}
          ACADEMY
        </h1>
        <p className="text-[#E8E8F0]/50 text-sm max-w-lg mx-auto">
          從基礎到 AI 自動駕駛，系統化學習 RC 遙控車技術。
        </p>

        {/* Unlock hint */}
        <div className="inline-flex items-center gap-3 mt-6 px-5 py-3 rounded-xl
                        border border-yellow/30 bg-yellow/5 text-left">
          <span className="text-lg shrink-0">🎓</span>
          <p className="font-space text-xs text-yellow/80 leading-relaxed">
            購買車款套組後，自動解鎖對應課程。<br className="hidden sm:block" />
            <span className="text-yellow/50">套組商品均包含指定課程的終身存取權。</span>
          </p>
        </div>
      </div>

      {/* ── Filter Tabs ── */}
      <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
        <Suspense>
          <CourseFilterTabs />
        </Suspense>
        <p className="font-space text-xs text-[#E8E8F0]/30">
          共{' '}
          <span className="text-[#E8E8F0]">{courses.length}</span>
          {' '}堂課程
        </p>
      </div>

      {/* ── Grid ── */}
      {courses.length === 0 ? (
        <div className="py-24 text-center text-[#E8E8F0]/30">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-space text-sm">沒有符合的課程</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const progress = unlockedMap[course.id]
            const unlocked = progress !== undefined
            return (
              <CourseCard
                key={course.id}
                course={{ ...course, progress: unlocked ? progress : null }}
                unlocked={unlocked}
                isLoggedIn={isLoggedIn}
              />
            )
          })}
        </div>
      )}

      {/* Upsell banner for guests */}
      {!isLoggedIn && (
        <div className="mt-16 rounded-2xl border border-neon/10 bg-neon/5 px-8 py-10 text-center">
          <p className="font-bebas text-3xl tracking-widest text-[#E8E8F0] mb-2">
            立即加入，開始學習
          </p>
          <p className="text-sm text-[#E8E8F0]/40 mb-6">
            登入帳號後即可查看課程詳情，購買套組後立即解鎖。
          </p>
          <div className="flex items-center justify-center gap-3">
            <a href="/register"
               className="px-6 py-2.5 bg-neon text-dark font-space text-xs font-bold
                          rounded-xl hover:bg-neon/90 transition-colors tracking-wider">
              免費註冊
            </a>
            <a href="/login"
               className="px-6 py-2.5 border border-white/10 text-[#E8E8F0]/50 font-space
                          text-xs rounded-xl hover:border-white/20 hover:text-[#E8E8F0]
                          transition-colors tracking-wider">
              登入
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
