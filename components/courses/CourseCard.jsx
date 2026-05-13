import Link from 'next/link'
import Image from 'next/image'

const LEVEL_STYLES = {
  '入門': 'bg-neon/15  text-neon',
  '初級': 'bg-blue-500/15 text-blue-400',
  '中級': 'bg-yellow/15 text-yellow',
  '進階': 'bg-neon2/15 text-neon2',
}

const TYPE_STYLES = {
  '基礎課程': 'bg-white/5   text-[#E8E8F0]/50',
  '硬體控制': 'bg-orange-500/15 text-orange-400',
  'AI 應用':  'bg-purple-500/15 text-purple-400',
}

const COURSE_EMOJI = {
  '基礎課程': '🏎',
  '硬體控制': '⚙️',
  'AI 應用':  '🤖',
}

export default function CourseCard({ course, unlocked, isLoggedIn }) {
  return (
    <div className="relative flex flex-col bg-dark2 rounded-2xl border border-white/5
                    hover:border-white/10 transition-all duration-300 overflow-hidden group">

      {/* Thumbnail */}
      <div className="relative aspect-video bg-dark3 overflow-hidden">
        {course.thumbnail ? (
          <Image
            src={course.thumbnail}
            alt={course.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl select-none">
            {COURSE_EMOJI[course.type] ?? '📚'}
          </div>
        )}

        {/* Lock overlay for non-unlocked */}
        {!unlocked && (
          <div className="absolute inset-0 bg-dark/60 backdrop-blur-[2px] flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20
                            flex items-center justify-center">
              <svg className="w-5 h-5 text-[#E8E8F0]/50" fill="none" viewBox="0 0 24 24"
                   stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
            </div>
          </div>
        )}

        {/* Unlocked checkmark */}
        {unlocked && (
          <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-neon flex items-center
                          justify-center shadow-[0_0_10px_rgba(0,255,178,0.5)]">
            <span className="text-dark text-xs font-bold">✓</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-5 gap-3">

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`font-space text-[10px] px-2 py-0.5 rounded uppercase tracking-wider
                            ${LEVEL_STYLES[course.level] ?? 'bg-white/5 text-[#E8E8F0]/40'}`}>
            {course.level}
          </span>
          <span className={`font-space text-[10px] px-2 py-0.5 rounded uppercase tracking-wider
                            ${TYPE_STYLES[course.type] ?? 'bg-white/5 text-[#E8E8F0]/40'}`}>
            {course.type}
          </span>
        </div>

        {/* Name */}
        <h3 className="font-semibold text-sm leading-snug text-[#E8E8F0]">{course.name}</h3>

        {/* Description */}
        <p className="text-xs text-[#E8E8F0]/50 leading-relaxed line-clamp-2">{course.description}</p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-[#E8E8F0]/30 text-xs font-space mt-auto">
          <span>⏱ {course.duration}</span>
          {!unlocked && (
            <>
              <span>·</span>
              <span className="text-neon/60">NT${course.price.toLocaleString()}</span>
            </>
          )}
        </div>

        {/* Progress bar (unlocked) */}
        {unlocked && course.progress != null && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-space text-[#E8E8F0]/30">
              <span>進度</span>
              <span className="text-neon">{course.progress}%</span>
            </div>
            <div className="h-1 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-neon rounded-full transition-all duration-500"
                style={{ width: `${course.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* CTA */}
        {unlocked ? (
          <Link
            href={`/courses/${course.slug}`}
            className="w-full py-2.5 rounded-xl text-center font-space text-xs font-bold
                       tracking-wider bg-neon/10 text-neon border border-neon/30
                       hover:bg-neon hover:text-dark transition-all duration-200"
          >
            繼續學習 →
          </Link>
        ) : isLoggedIn ? (
          <Link
            href={`/shop?courseId=${course.id}`}
            className="w-full py-2.5 rounded-xl text-center font-space text-xs font-bold
                       tracking-wider bg-dark3 border border-white/10 text-[#E8E8F0]/50
                       hover:border-neon2/40 hover:text-neon2 transition-all duration-200"
          >
            🔒 購買解鎖
          </Link>
        ) : (
          <Link
            href="/login"
            className="w-full py-2.5 rounded-xl text-center font-space text-xs font-bold
                       tracking-wider bg-dark3 border border-white/10 text-[#E8E8F0]/30
                       hover:border-white/20 hover:text-[#E8E8F0]/60 transition-all duration-200"
          >
            登入後查看
          </Link>
        )}
      </div>
    </div>
  )
}
