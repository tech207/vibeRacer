'use client'

import { useState, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import ImageUpload from '@/components/ui/ImageUpload'

const LEVELS = [
  { value: 'BEGINNER',     label: '入門' },
  { value: 'INTERMEDIATE', label: '進階' },
  { value: 'ADVANCED',     label: '高級' },
]

const TYPES = [
  { value: 'VIDEO', label: '錄播影片' },
  { value: 'LIVE',  label: '直播課程' },
  { value: 'HYBRID', label: '混合式' },
]

const CAT_LABEL = {
  CAR: '競速車', DRIFT: '漂移車', CRAWLER: '越野車', ACCESSORY: '配件', BUNDLE: '套組',
}

function autoSlug(name) {
  return name.toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function DisableModal({ courseName, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">確認下架課程</h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要下架「<span className="text-[#E8E8F0]/80">{courseName}</span>」嗎？<br />
          下架後課程將不再顯示於前台，已解鎖的學員不受影響。
        </p>
        <div className="flex gap-3 justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors"
          >
            取消
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 font-space text-xs bg-red-500/15 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/25 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {loading && <span className="w-3 h-3 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />}
            確認下架
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CourseForm({ course, products }) {
  const router = useRouter()
  const isEdit = !!course

  const initialLinked = isEdit
    ? (course.products ?? []).map((p) => p.id)
    : []

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name:        course?.name        ?? '',
      slug:        course?.slug        ?? '',
      description: course?.description ?? '',
      level:       course?.level       ?? 'BEGINNER',
      type:        course?.type        ?? 'VIDEO',
      duration:    course?.duration    ?? '',
      price:       course?.price       ?? '',
      videoUrl:    course?.videoUrl    ?? '',
    },
  })

  const [thumbnail, setThumbnail]         = useState(course?.thumbnail ?? null)
  const [linkedIds, setLinkedIds]         = useState(initialLinked)
  const [isActive, setIsActive]           = useState(course?.isActive ?? true)
  const [toast, setToast]                 = useState(null)
  const [showDisableModal, setShowDisableModal] = useState(false)
  const [disabling, setDisabling]         = useState(false)
  const [productSearch, setProductSearch] = useState('')

  const slugAuto = useRef(!isEdit)
  const watchName = watch('name')

  useEffect(() => {
    if (slugAuto.current) {
      setValue('slug', autoSlug(watchName))
    }
  }, [watchName, setValue])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const toggleLinked = (id) => {
    setLinkedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const submit = async (data, active) => {
    const payload = {
      ...data,
      price:          Number(data.price),
      thumbnail:      thumbnail || null,
      isActive:       active,
      linkedProductIds: linkedIds,
    }

    const url    = isEdit ? `/api/admin/courses/${course.id}` : '/api/admin/courses'
    const method = isEdit ? 'PUT' : 'POST'

    const res  = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()

    if (!res.ok) { showToast(json.error ?? '儲存失敗', 'error'); return }
    showToast(active ? '課程已上架' : '已儲存為草稿')
    setTimeout(() => { router.push('/admin/courses'); router.refresh() }, 900)
  }

  const handleDisable = async () => {
    setDisabling(true)
    try {
      await fetch(`/api/admin/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: false }),
      })
      showToast('課程已下架')
      setTimeout(() => { router.push('/admin/courses'); router.refresh() }, 900)
    } finally {
      setDisabling(false)
      setShowDisableModal(false)
    }
  }

  const filteredProducts = (products ?? []).filter((p) => {
    if (!productSearch) return true
    const q = productSearch.toLowerCase()
    return p.name.toLowerCase().includes(q) || p.slug?.toLowerCase().includes(q)
  })

  const input = (err) =>
    `w-full bg-dark3 border rounded-xl px-4 py-2.5 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none transition-colors ${
      err ? 'border-red-500/50 focus:border-red-500/80' : 'border-white/10 focus:border-neon/40'
    }`
  const label = 'block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5'
  const errCls = 'font-space text-[10px] text-red-400 mt-1'

  return (
    <>
      <form className="space-y-5 max-w-3xl">

        {/* ── 基本資料 ────────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">基本資料</h2>

          <div>
            <label className={label}>課程名稱 *</label>
            <input
              {...register('name', { required: '請輸入課程名稱' })}
              className={input(errors.name)}
              placeholder="e.g. RC 入門完全指南"
            />
            {errors.name && <p className={errCls}>{errors.name.message}</p>}
          </div>

          <div>
            <label className={label}>網址 Slug *</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-space text-xs text-[#E8E8F0]/25 pointer-events-none select-none">
                /courses/
              </span>
              <input
                {...register('slug', {
                  required: '請輸入 slug',
                  pattern: { value: /^[a-z0-9-]+$/, message: '只能使用小寫英文、數字、連字號' },
                  onChange: () => { slugAuto.current = false },
                })}
                className={`${input(errors.slug)} pl-[72px]`}
                placeholder="rc-beginner-guide"
              />
            </div>
            {errors.slug && <p className={errCls}>{errors.slug.message}</p>}
          </div>

          <div>
            <label className={label}>課程描述 *</label>
            <textarea
              {...register('description', { required: '請輸入課程描述' })}
              className={`${input(errors.description)} resize-none`}
              rows={4}
              placeholder="詳細描述課程內容、學習目標與適合對象..."
            />
            {errors.description && <p className={errCls}>{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className={label}>難度等級 *</label>
              <select {...register('level', { required: true })} className={input(errors.level)}>
                {LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>課程類型 *</label>
              <select {...register('type', { required: true })} className={input(errors.type)}>
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>課程時長</label>
              <input
                {...register('duration')}
                className={input(false)}
                placeholder="e.g. 3 小時 20 分"
              />
            </div>
          </div>
        </section>

        {/* ── 定價 ────────────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">定價</h2>
          <div className="max-w-[200px]">
            <label className={label}>課程售價 (NT$) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-space text-[10px] text-[#E8E8F0]/25 pointer-events-none">NT$</span>
              <input
                type="number" min={0}
                {...register('price', { required: '必填', min: { value: 0, message: '≥ 0' }, valueAsNumber: true })}
                className={`${input(errors.price)} pl-10`}
                placeholder="1990"
              />
            </div>
            {errors.price && <p className={errCls}>{errors.price.message}</p>}
          </div>
        </section>

        {/* ── 封面與影片 ──────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">封面與影片</h2>

          <div>
            <label className={label}>封面圖片</label>
            {thumbnail ? (
              <div className="relative w-48 h-28 rounded-xl overflow-hidden border border-white/10 group mb-3">
                <Image src={thumbnail} alt="封面" fill sizes="192px" className="object-cover" />
                <button
                  type="button"
                  onClick={() => setThumbnail(null)}
                  className="absolute inset-0 bg-dark/65 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <span className="font-space text-xs text-neon2">✕ 移除</span>
                </button>
              </div>
            ) : (
              <ImageUpload onUpload={(url) => setThumbnail(url)} />
            )}
          </div>

          <div>
            <label className={label}>預覽影片 URL</label>
            <input
              {...register('videoUrl')}
              className={input(false)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>
        </section>

        {/* ── 關聯商品 ────────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-1">關聯商品</h2>
          <p className="font-space text-[10px] text-[#E8E8F0]/25 mb-4">
            勾選後，購買這些商品的用戶可自動解鎖本課程
          </p>

          {(products ?? []).length === 0 ? (
            <p className="font-space text-xs text-[#E8E8F0]/30 py-6 text-center border border-dashed border-white/10 rounded-xl">
              尚無商品
            </p>
          ) : (
            <>
              <input
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="搜尋商品..."
                className="w-full bg-dark3 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 mb-3 transition-colors"
              />
              <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                {filteredProducts.map((p) => {
                  const checked = linkedIds.includes(p.id)
                  return (
                    <label
                      key={p.id}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
                        checked ? 'bg-neon/5 border border-neon/15' : 'border border-transparent hover:bg-white/[0.03]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleLinked(p.id)}
                        className="accent-[#39FF14] w-4 h-4 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#E8E8F0]/80 truncate">{p.name}</p>
                        <p className="font-space text-[10px] text-[#E8E8F0]/25">
                          {CAT_LABEL[p.category] ?? p.category} · NT${p.price?.toLocaleString()}
                        </p>
                      </div>
                    </label>
                  )
                })}
                {filteredProducts.length === 0 && (
                  <p className="font-space text-xs text-[#E8E8F0]/25 py-4 text-center">無符合結果</p>
                )}
              </div>
              {linkedIds.length > 0 && (
                <p className="font-space text-[10px] text-neon mt-3">
                  已勾選 {linkedIds.length} 個商品
                </p>
              )}
            </>
          )}
        </section>

        {/* ── 上架狀態 ────────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-4">上架狀態</h2>
          <button
            type="button"
            onClick={() => setIsActive((v) => !v)}
            className="flex items-center gap-3 group"
          >
            <div className={`w-11 h-6 rounded-full transition-colors duration-200 relative shrink-0 ${isActive ? 'bg-neon' : 'bg-white/10'}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-dark shadow-md transition-all duration-200 ${isActive ? 'left-[22px]' : 'left-0.5'}`} />
            </div>
            <span className={`font-space text-xs transition-colors ${isActive ? 'text-[#E8E8F0]/70' : 'text-[#E8E8F0]/30'}`}>
              {isActive ? '上架中（前台可見）' : '已下架（不顯示於前台）'}
            </span>
          </button>
        </section>

        {/* ── 操作按鈕 ────────────────────────────────────────── */}
        <div className="flex items-center justify-between pt-2 pb-4">
          <div>
            {isEdit && course?.isActive && (
              <button
                type="button"
                onClick={() => setShowDisableModal(true)}
                className="font-space text-xs text-red-400/50 hover:text-red-400 transition-colors px-3 py-2 rounded-xl hover:bg-red-400/5 border border-transparent hover:border-red-400/20"
              >
                下架課程
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-5 py-2.5 font-space text-xs text-[#E8E8F0]/40 hover:text-[#E8E8F0]/60 transition-colors rounded-xl"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSubmit((data) => submit(data, false))}
              disabled={isSubmitting}
              className="px-6 py-2.5 font-space text-xs border border-white/20 text-[#E8E8F0]/60 hover:border-neon/30 hover:text-[#E8E8F0] disabled:opacity-50 rounded-xl transition-colors"
            >
              儲存草稿
            </button>
            <button
              type="button"
              onClick={handleSubmit((data) => submit(data, true))}
              disabled={isSubmitting}
              className="px-6 py-2.5 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {isSubmitting && <span className="w-3.5 h-3.5 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
              儲存並上架
            </button>
          </div>
        </div>
      </form>

      {showDisableModal && (
        <DisableModal
          courseName={course?.name}
          onConfirm={handleDisable}
          onCancel={() => setShowDisableModal(false)}
          loading={disabling}
        />
      )}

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
