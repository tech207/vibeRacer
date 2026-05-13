'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import ImageUpload from '@/components/ui/ImageUpload'

const CATEGORIES = [
  { value: 'CAR',       label: '競速車' },
  { value: 'DRIFT',     label: '漂移車' },
  { value: 'CRAWLER',   label: '越野車' },
  { value: 'ACCESSORY', label: '配件' },
  { value: 'BUNDLE',    label: '套組' },
]

function autoSlug(name) {
  return name.toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function DisableModal({ productName, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">確認停用商品</h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要停用「<span className="text-[#E8E8F0]/80">{productName}</span>」嗎？<br />
          停用後商品將不再顯示於商城，訂單記錄不受影響。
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
            確認停用
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ProductForm({ product, courses }) {
  const router = useRouter()
  const isEdit = !!product

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      name:        product?.name        ?? '',
      slug:        product?.slug        ?? '',
      description: product?.description ?? '',
      category:    product?.category    ?? 'CAR',
      brand:       product?.brand       ?? 'Vibe Racer',
      price:       product?.price       ?? '',
      oldPrice:    product?.oldPrice    ?? '',
      stock:       product?.stock       ?? 0,
      badge:       product?.badge       ?? '',
      courseId:    product?.courseId    ?? '',
    },
  })

  const [images, setImages] = useState(Array.isArray(product?.images) ? product.images : [])
  const [isActive, setIsActive] = useState(product?.isActive ?? true)
  const [toast, setToast] = useState(null)
  const [showDisableModal, setShowDisableModal] = useState(false)
  const [disabling, setDisabling] = useState(false)
  const [dragIdx, setDragIdx] = useState(null)

  const slugAuto = useRef(!isEdit)

  const watchName     = watch('name')
  const watchPrice    = watch('price')
  const watchOldPrice = watch('oldPrice')
  const watchStock    = watch('stock')

  // Auto-generate slug from name
  useEffect(() => {
    if (slugAuto.current) {
      setValue('slug', autoSlug(watchName))
    }
  }, [watchName, setValue])

  const savings = useMemo(() => {
    const price    = Number(watchPrice)
    const oldPrice = Number(watchOldPrice)
    if (price > 0 && oldPrice > price) {
      const saved = oldPrice - price
      return { saved, pct: Math.round((saved / oldPrice) * 100) }
    }
    return null
  }, [watchPrice, watchOldPrice])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const submit = async (data, active) => {
    const payload = {
      ...data,
      price:    Number(data.price),
      oldPrice: data.oldPrice && Number(data.oldPrice) > 0 ? Number(data.oldPrice) : null,
      stock:    Number(data.stock),
      badge:    data.badge || null,
      courseId: data.courseId || null,
      images,
      isActive: active,
    }

    const url    = isEdit ? `/api/admin/products/${product.id}` : '/api/admin/products'
    const method = isEdit ? 'PUT' : 'POST'

    const res  = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const json = await res.json()

    if (!res.ok) { showToast(json.error ?? '儲存失敗', 'error'); return }
    showToast(active ? '商品已上架' : '已儲存為草稿')
    setTimeout(() => { router.push('/admin/products'); router.refresh() }, 900)
  }

  const handleDisable = async () => {
    setDisabling(true)
    try {
      await fetch(`/api/admin/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: false }),
      })
      showToast('商品已停用')
      setTimeout(() => { router.push('/admin/products'); router.refresh() }, 900)
    } finally {
      setDisabling(false)
      setShowDisableModal(false)
    }
  }

  // Image management
  const addImage    = (url)  => { if (images.length < 6) setImages((p) => [...p, url]) }
  const removeImage = (idx)  => setImages((p) => p.filter((_, i) => i !== idx))

  const onDragStart = (i) => setDragIdx(i)
  const onDragOver  = (e, i) => {
    e.preventDefault()
    if (dragIdx === null || dragIdx === i) return
    setImages((prev) => {
      const arr     = [...prev]
      const [moved] = arr.splice(dragIdx, 1)
      arr.splice(i, 0, moved)
      return arr
    })
    setDragIdx(i)
  }
  const onDragEnd = () => setDragIdx(null)

  const input = (err) =>
    `w-full bg-dark3 border rounded-xl px-4 py-2.5 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none transition-colors ${
      err ? 'border-red-500/50 focus:border-red-500/80' : 'border-white/10 focus:border-neon/40'
    }`
  const label = 'block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5'
  const err   = 'font-space text-[10px] text-red-400 mt-1'

  return (
    <>
      <form className="space-y-5 max-w-3xl">

        {/* ── 基本資料 ─────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">基本資料</h2>

          {/* Name */}
          <div>
            <label className={label}>商品名稱 *</label>
            <input
              {...register('name', { required: '請輸入商品名稱' })}
              className={input(errors.name)}
              placeholder="e.g. X1 Pro 競速套組"
            />
            {errors.name && <p className={err}>{errors.name.message}</p>}
          </div>

          {/* Slug preview */}
          <div>
            <label className={label}>網址 Slug *</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-space text-xs text-[#E8E8F0]/25 pointer-events-none select-none">
                /shop/
              </span>
              <input
                {...register('slug', {
                  required: '請輸入 slug',
                  pattern: { value: /^[a-z0-9-]+$/, message: '只能使用小寫英文、數字、連字號' },
                  onChange: () => { slugAuto.current = false },
                })}
                className={`${input(errors.slug)} pl-[56px]`}
                placeholder="x1-pro-racing"
              />
            </div>
            {errors.slug && <p className={err}>{errors.slug.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className={label}>商品描述 *</label>
            <textarea
              {...register('description', { required: '請輸入商品描述' })}
              className={`${input(errors.description)} resize-none`}
              rows={4}
              placeholder="詳細描述此商品的特色、規格與適用對象..."
            />
            {errors.description && <p className={err}>{errors.description.message}</p>}
          </div>

          {/* Category + Brand */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>商品分類 *</label>
              <select {...register('category', { required: true })} className={input(errors.category)}>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label} ({c.value})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>品牌</label>
              <input {...register('brand')} className={input(false)} placeholder="Vibe Racer" />
            </div>
          </div>
        </section>

        {/* ── 價格與庫存 ───────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">價格與庫存</h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {/* Price */}
            <div>
              <label className={label}>售價 (NT$) *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-space text-[10px] text-[#E8E8F0]/25 pointer-events-none">NT$</span>
                <input
                  type="number" min={0}
                  {...register('price', { required: '必填', min: { value: 1, message: '需 > 0' }, valueAsNumber: true })}
                  className={`${input(errors.price)} pl-10`}
                  placeholder="9900"
                />
              </div>
              {errors.price && <p className={err}>{errors.price.message}</p>}
            </div>

            {/* Old price */}
            <div>
              <label className={label}>原價 (NT$)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-space text-[10px] text-[#E8E8F0]/25 pointer-events-none">NT$</span>
                <input
                  type="number" min={0}
                  {...register('oldPrice', {
                    valueAsNumber: true,
                    validate: (v) => {
                      if (!v || isNaN(v) || v <= 0) return true
                      const price = Number(watchPrice)
                      return v > price || '原價需大於售價'
                    },
                  })}
                  className={`${input(errors.oldPrice)} pl-10`}
                  placeholder="12900"
                />
              </div>
              {errors.oldPrice && <p className={err}>{errors.oldPrice.message}</p>}
              {savings && !errors.oldPrice && (
                <p className="font-space text-[10px] text-neon mt-1">
                  省 NT${savings.saved.toLocaleString()}（{savings.pct}%）
                </p>
              )}
            </div>

            {/* Stock */}
            <div>
              <label className={label}>庫存 *</label>
              <input
                type="number" min={0}
                {...register('stock', { required: '必填', min: { value: 0, message: '≥ 0' }, valueAsNumber: true })}
                className={input(errors.stock)}
              />
              {errors.stock && <p className={err}>{errors.stock.message}</p>}
              {!errors.stock && Number(watchStock) === 0 && (
                <p className="font-space text-[10px] text-yellow mt-1">庫存為零，將顯示「無庫存」</p>
              )}
            </div>

            {/* Badge */}
            <div>
              <label className={label}>Badge 標籤</label>
              <select {...register('badge')} className={input(false)}>
                <option value="">無</option>
                <option value="NEW">NEW</option>
                <option value="HOT">HOT</option>
                <option value="SALE">SALE</option>
              </select>
            </div>
          </div>
        </section>

        {/* ── 關聯課程 ─────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-4">關聯課程</h2>
          <label className={label}>綁定課程（購買後自動解鎖）</label>
          <select {...register('courseId')} className={input(false)}>
            <option value="">— 不綁定課程 —</option>
            {(courses ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}（{c.level}）</option>
            ))}
          </select>
        </section>

        {/* ── 商品圖片 ─────────────────────────────────────── */}
        <section className="rounded-2xl border border-white/5 bg-dark2 p-6">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">商品圖片</h2>
          <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1 mb-4">
            最多 6 張 · 第一張為主圖 · 拖曳可排序
          </p>

          {images.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-4">
              {images.map((url, i) => (
                <div
                  key={`${url}-${i}`}
                  draggable
                  onDragStart={() => onDragStart(i)}
                  onDragOver={(e) => onDragOver(e, i)}
                  onDragEnd={onDragEnd}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border group cursor-grab active:cursor-grabbing transition-all duration-150 ${
                    dragIdx === i ? 'opacity-40 scale-95 border-neon/30' : 'border-white/10 hover:border-neon/30'
                  }`}
                >
                  <Image src={url} alt="" fill sizes="80px" className="object-cover" />
                  {i === 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-neon/85 text-dark font-space text-[7px] text-center py-0.5 font-bold tracking-wider">
                      主圖
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute inset-0 bg-dark/65 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <span className="font-space text-xs text-neon2">✕ 移除</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {images.length < 6
            ? <ImageUpload multiple onUpload={addImage} />
            : (
              <p className="font-space text-[10px] text-[#E8E8F0]/25 text-center py-4 border border-dashed border-white/10 rounded-xl">
                已達上限（6 張）
              </p>
            )
          }
        </section>

        {/* ── 上架狀態 ─────────────────────────────────────── */}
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
              {isActive ? '上架中（商城可見）' : '已下架（不顯示於商城）'}
            </span>
          </button>
        </section>

        {/* ── 操作按鈕 ─────────────────────────────────────── */}
        <div className="flex items-center justify-between pt-2 pb-4">
          <div>
            {isEdit && product?.isActive && (
              <button
                type="button"
                onClick={() => setShowDisableModal(true)}
                className="font-space text-xs text-red-400/50 hover:text-red-400 transition-colors px-3 py-2 rounded-xl hover:bg-red-400/5 border border-transparent hover:border-red-400/20"
              >
                停用商品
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

      {/* ── Disable Modal ────────────────────────────────────── */}
      {showDisableModal && (
        <DisableModal
          productName={product?.name}
          onConfirm={handleDisable}
          onCancel={() => setShowDisableModal(false)}
          loading={disabling}
        />
      )}

      {/* ── Toast ────────────────────────────────────────────── */}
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
