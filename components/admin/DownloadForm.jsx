'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'

const TYPES = [
  { value: 'SOFTWARE', label: '軟體 & 驅動' },
  { value: 'PDF',      label: '課程教材 PDF' },
  { value: 'MANUAL',   label: '產品手冊' },
]

const PERMISSIONS = [
  { value: 'FREE',          label: '免費下載',  hint: '所有訪客皆可下載' },
  { value: 'MEMBER',        label: '會員限定',  hint: '需登入帳號' },
  { value: 'COURSE_UNLOCK', label: '課程解鎖',  hint: '需解鎖指定課程' },
]

const EMOJI_PRESETS = ['💾', '📱', '🤖', '🧩', '🔧', '🎯', '📗', '📄', '⚡', '🏆', '💻', '📚', '📋', '🔩', '🎮']

export default function DownloadForm({ download, courses }) {
  const router  = useRouter()
  const isEdit  = !!download

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name:        download?.name        ?? '',
      description: download?.description ?? '',
      type:        download?.type        ?? 'SOFTWARE',
      permission:  download?.permission  ?? 'FREE',
      courseId:    download?.courseId    ?? '',
      fileSize:    download?.fileSize    ?? '',
    },
  })

  const [urlMode, setUrlMode] = useState(
    download?.externalUrl ? 'external' : 'file'
  )
  const [fileUrl,     setFileUrl]     = useState(download?.fileUrl     ?? '')
  const [externalUrl, setExternalUrl] = useState(download?.externalUrl ?? '')
  const [icon,        setIcon]        = useState(download?.icon        ?? '📄')
  const [isActive,    setIsActive]    = useState(download?.isActive    ?? true)
  const [toast,       setToast]       = useState(null)

  const watchPermission = watch('permission')

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const submit = async (data) => {
    const payload = {
      ...data,
      courseId:    watchPermission === 'COURSE_UNLOCK' ? (data.courseId || null) : null,
      fileUrl:     urlMode === 'file'     ? (fileUrl     || null) : null,
      externalUrl: urlMode === 'external' ? (externalUrl || null) : null,
      icon:        icon || null,
      isActive,
    }

    const url    = isEdit ? `/api/admin/downloads/${download.id}` : '/api/admin/downloads'
    const method = isEdit ? 'PUT' : 'POST'

    const res  = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()

    if (!res.ok) { showToast(json.error ?? '儲存失敗', 'error'); return }
    showToast('儲存成功')
    setTimeout(() => { router.push('/admin/downloads'); router.refresh() }, 900)
  }

  const inp = (err) =>
    `w-full bg-dark3 border rounded-xl px-4 py-2.5 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none transition-colors ${
      err ? 'border-red-500/50 focus:border-red-500/80' : 'border-white/10 focus:border-neon/40'
    }`
  const lbl  = 'block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5'
  const errC = 'font-space text-[10px] text-red-400 mt-1'

  return (
    <>
      <form className="space-y-5 max-w-3xl">

        {/* ── 基本資料 ──────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">基本資料</h2>

          <div>
            <label className={lbl}>資源名稱 *</label>
            <input
              {...register('name', { required: '請輸入資源名稱' })}
              className={inp(errors.name)}
              placeholder="e.g. Vibe OS 驅動程式 v2.4"
            />
            {errors.name && <p className={errC}>{errors.name.message}</p>}
          </div>

          <div>
            <label className={lbl}>描述說明 *</label>
            <textarea
              {...register('description', { required: '請輸入描述' })}
              className={`${inp(errors.description)} resize-none`}
              rows={3}
              placeholder="支援系統版本、用途說明等..."
            />
            {errors.description && <p className={errC}>{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={lbl}>類型 *</label>
              <select {...register('type')} className={inp(false)}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={lbl}>檔案大小 / 說明</label>
              <input
                {...register('fileSize')}
                className={inp(false)}
                placeholder="e.g. 48 MB 或 外部連結"
              />
            </div>
          </div>
        </section>

        {/* ── 下載權限 ──────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">下載權限</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PERMISSIONS.map((p) => {
              const active = watchPermission === p.value
              return (
                <label
                  key={p.value}
                  className={`flex flex-col gap-1 px-4 py-3.5 rounded-xl cursor-pointer border transition-all ${
                    active
                      ? 'border-neon/30 bg-neon/5'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <input
                    type="radio"
                    value={p.value}
                    {...register('permission')}
                    className="sr-only"
                  />
                  <span className={`font-space text-xs font-medium ${active ? 'text-neon' : 'text-[#E8E8F0]/60'}`}>
                    {p.label}
                  </span>
                  <span className="font-space text-[10px] text-[#E8E8F0]/30">{p.hint}</span>
                </label>
              )
            })}
          </div>

          {watchPermission === 'COURSE_UNLOCK' && (
            <div>
              <label className={lbl}>關聯課程 *</label>
              <select
                {...register('courseId', {
                  validate: (v) => watchPermission !== 'COURSE_UNLOCK' || !!v || '請選擇關聯課程',
                })}
                className={inp(errors.courseId)}
              >
                <option value="">— 選擇課程（留空 = 解鎖任意課程即可）—</option>
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.courseId && <p className={errC}>{errors.courseId.message}</p>}
              <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1">
                留空表示解鎖任意課程即可下載；選擇課程則僅限解鎖該課程的用戶。
              </p>
            </div>
          )}
        </section>

        {/* ── 下載連結 ──────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">下載連結</h2>

          <div className="flex gap-3">
            {[
              { mode: 'file',     label: '📁 檔案 URL（Cloudinary / CDN）' },
              { mode: 'external', label: '🔗 外部連結（App Store 等）' },
            ].map(({ mode, label }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setUrlMode(mode)}
                className={`flex-1 px-4 py-2.5 font-space text-xs rounded-xl border transition-colors ${
                  urlMode === mode
                    ? 'border-neon/30 bg-neon/5 text-neon'
                    : 'border-white/10 text-[#E8E8F0]/40 hover:border-white/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {urlMode === 'file' ? (
            <div>
              <label className={lbl}>Cloudinary / CDN URL</label>
              <input
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                className={inp(false)}
                placeholder="https://res.cloudinary.com/..."
              />
              <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1">
                請先上傳至 Cloudinary，再貼上 URL。留空表示「即將上線」。
              </p>
            </div>
          ) : (
            <div>
              <label className={lbl}>外部連結 URL</label>
              <input
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                className={inp(false)}
                placeholder="https://apps.apple.com/..."
              />
            </div>
          )}
        </section>

        {/* ── Icon ──────────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">圖示 Icon</h2>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-dark3 border border-white/10 flex items-center justify-center text-3xl shrink-0">
              {icon || '📄'}
            </div>
            <div className="flex-1">
              <label className={lbl}>自訂 Emoji</label>
              <input
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className={`${inp(false)} max-w-[120px]`}
                placeholder="📄"
                maxLength={4}
              />
            </div>
          </div>

          <div>
            <p className={lbl}>快速選擇</p>
            <div className="flex flex-wrap gap-2">
              {EMOJI_PRESETS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setIcon(e)}
                  className={`w-9 h-9 rounded-lg text-xl flex items-center justify-center transition-colors ${
                    icon === e
                      ? 'bg-neon/10 border border-neon/30'
                      : 'bg-dark3 border border-white/5 hover:border-white/20'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── 上架狀態 ──────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-4">上架狀態</h2>
          <button
            type="button"
            onClick={() => setIsActive((v) => !v)}
            className="flex items-center gap-3"
          >
            <div className={`w-11 h-6 rounded-full transition-colors duration-200 relative shrink-0 ${isActive ? 'bg-neon' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-dark shadow-md transition-all duration-200 ${isActive ? 'left-[22px]' : 'left-0.5'}`} />
            </div>
            <span className={`font-space text-xs transition-colors ${isActive ? 'text-[#E8E8F0]/70' : 'text-[#E8E8F0]/30'}`}>
              {isActive ? '已上架（前台可見）' : '已下架'}
            </span>
          </button>
        </section>

        {/* ── 操作按鈕 ──────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-2 pb-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 font-space text-xs text-[#E8E8F0]/40 hover:text-[#E8E8F0]/60 transition-colors rounded-xl"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit(submit)}
            disabled={isSubmitting}
            className="px-6 py-2.5 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {isSubmitting && <span className="w-3.5 h-3.5 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
            {isEdit ? '儲存變更' : '新增資源'}
          </button>
        </div>
      </form>

      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl font-space text-xs shadow-2xl border pointer-events-none ${
          toast.type === 'error'
            ? 'bg-red-500/20 border-red-500/30 text-red-400'
            : 'bg-neon/10 border-neon/20 text-neon'
        }`}>
          {toast.msg}
        </div>
      )}
    </>
  )
}
