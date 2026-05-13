'use client'

import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useCartStore } from '@/lib/stores/cartStore'
import { useShippingConfig } from '@/lib/hooks/useShippingConfig'

const TW_CITIES = [
  '台北市','新北市','桃園市','台中市','台南市','高雄市',
  '基隆市','新竹市','嘉義市','新竹縣','苗栗縣','彰化縣',
  '南投縣','雲林縣','嘉義縣','屏東縣','宜蘭縣','花蓮縣',
  '台東縣','澎湖縣','金門縣','連江縣',
]

const STEPS = ['收件資料', '確認訂單', '前往付款']

// ── Step Indicator ─────────────────────────────────────────────────────────────
function StepIndicator({ current }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((label, i) => {
        const done   = i < current
        const active = i === current
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-space text-xs font-bold
                              transition-all duration-300
                              ${done   ? 'bg-neon text-dark'
                              : active ? 'bg-neon/20 text-neon border border-neon/50'
                              :          'bg-white/5 text-[#E8E8F0]/20 border border-white/10'}`}>
                {done ? '✓' : i + 1}
              </div>
              <span className={`font-space text-[10px] uppercase tracking-wider transition-colors
                                ${active ? 'text-neon' : done ? 'text-[#E8E8F0]/50' : 'text-[#E8E8F0]/20'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-20 h-px mx-1 mb-5 transition-colors ${done ? 'bg-neon/40' : 'bg-white/10'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Field ──────────────────────────────────────────────────────────────────────
function Field({ label, error, children }) {
  return (
    <div>
      <label className="block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-widest mb-1.5">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 font-space text-[10px] text-neon2">{error}</p>}
    </div>
  )
}

const inputCls = `w-full bg-dark3 border border-white/10 rounded-lg px-4 py-2.5 text-sm
                  placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/50
                  transition-colors`

// ── Step 1: Shipping Form ──────────────────────────────────────────────────────
function ShippingStep({ onNext, defaultValues }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="姓名 *" error={errors.name?.message}>
          <input
            {...register('name', { required: '請填寫姓名' })}
            placeholder="王小明"
            className={inputCls}
          />
        </Field>

        <Field label="Email *" error={errors.email?.message}>
          <input
            {...register('email', {
              required: '請填寫 Email',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email 格式不正確' },
            })}
            type="email"
            placeholder="you@example.com"
            className={inputCls}
          />
        </Field>
      </div>

      <Field label="手機號碼 *" error={errors.phone?.message}>
        <input
          {...register('phone', {
            required: '請填寫手機號碼',
            pattern: { value: /^09\d{8}$/, message: '格式應為 09XXXXXXXX（10 碼）' },
          })}
          placeholder="0912345678"
          className={inputCls}
        />
      </Field>

      <Field label="縣市 *" error={errors.city?.message}>
        <select
          {...register('city', { required: '請選擇縣市' })}
          className={`${inputCls} cursor-pointer`}
          defaultValue=""
        >
          <option value="" disabled>請選擇縣市</option>
          {TW_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>

      <Field label="詳細地址 *" error={errors.address?.message}>
        <input
          {...register('address', { required: '請填寫詳細地址', minLength: { value: 5, message: '地址至少 5 個字元' } })}
          placeholder="中正區忠孝東路一段 1 號 3 樓"
          className={inputCls}
        />
      </Field>

      <button
        type="submit"
        className="w-full py-3 bg-neon text-dark font-space text-sm font-bold
                   rounded-xl hover:bg-neon/90 transition-colors tracking-wider mt-2"
      >
        下一步：確認訂單 →
      </button>
    </form>
  )
}

// ── Step 2: Order Review ───────────────────────────────────────────────────────
function ReviewStep({ shipping: shippingInfo, items, onBack, onConfirm, submitting, freeShippingThreshold, shippingFee }) {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingFee
  const total    = subtotal + shipping

  return (
    <div className="space-y-6">
      {/* Shipping info */}
      <div className="bg-dark3 rounded-xl p-5 border border-white/5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-widest">
            收件資料
          </h3>
          <button onClick={onBack} className="font-space text-[10px] text-neon/60 hover:text-neon transition-colors">
            修改
          </button>
        </div>
        <p className="text-sm text-[#E8E8F0]/80">{shippingInfo.name} · {shippingInfo.phone}</p>
        <p className="text-sm text-[#E8E8F0]/60 mt-0.5">{shippingInfo.city}{shippingInfo.address}</p>
      </div>

      {/* Items */}
      <div className="bg-dark3 rounded-xl border border-white/5 divide-y divide-white/5">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 px-5 py-3">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-dark2 shrink-0">
              {item.image
                ? <Image src={item.image} alt={item.name} fill sizes="40px" className="object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-lg">
                    {item.type === 'course' ? '🎓' : '🏎'}
                  </div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{item.name}</p>
              <p className="font-space text-[10px] text-[#E8E8F0]/30">×{item.qty}</p>
            </div>
            <span className="font-space text-xs text-[#E8E8F0]/70 shrink-0">
              NT${(item.price * item.qty).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="bg-dark3 rounded-xl p-5 border border-white/5 space-y-3 text-sm">
        <div className="flex justify-between text-[#E8E8F0]/60">
          <span>小計</span>
          <span className="font-space">NT${subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-[#E8E8F0]/60">
          <span>運費</span>
          <span className="font-space">
            {shipping === 0 ? <span className="text-neon text-xs">免運</span> : `NT$${shipping}`}
          </span>
        </div>
        <div className="h-px bg-white/5" />
        <div className="flex justify-between items-center">
          <span className="text-[#E8E8F0]/50 text-xs">總計</span>
          <span className="font-bebas text-3xl text-neon tracking-wider">
            NT${total.toLocaleString()}
          </span>
        </div>
      </div>

      <button
        onClick={() => onConfirm({ subtotal, shipping, total })}
        disabled={submitting}
        className="w-full py-3 bg-neon text-dark font-space text-sm font-bold
                   rounded-xl hover:bg-neon/90 transition-colors tracking-wider
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? '建立訂單中...' : '確認並前往付款 →'}
      </button>
    </div>
  )
}

// ── Step 3: Redirecting ────────────────────────────────────────────────────────
function RedirectStep({ htmlForm }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!containerRef.current || !htmlForm) return
    containerRef.current.innerHTML = htmlForm
    const form = containerRef.current.querySelector('form')
    form?.submit()
  }, [htmlForm])

  return (
    <div className="flex flex-col items-center gap-6 py-16 text-center">
      <div className="w-12 h-12 border-2 border-neon/30 border-t-neon rounded-full animate-spin" />
      <div>
        <h2 className="font-bebas text-3xl tracking-widest text-[#E8E8F0] mb-2">
          正在跳轉付款頁
        </h2>
        <p className="text-sm text-[#E8E8F0]/40">請稍候，即將跳轉至綠界付款頁面...</p>
      </div>
      {/* Hidden form container — auto-submits */}
      <div ref={containerRef} className="hidden" />
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const router     = useRouter()
  const items      = useCartStore((s) => s.items)
  const clearCart  = useCartStore((s) => s.clearCart)
  const { freeShippingThreshold, shippingFee } = useShippingConfig()

  const [step, setStep]           = useState(0)
  const [shippingInfo, setShipping] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [ecpayHtml, setEcpayHtml]   = useState(null)

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) router.replace('/cart')
  }, [items, router])

  const handleShippingNext = (data) => {
    setShipping(data)
    setStep(1)
  }

  const handleConfirm = async ({ shipping, total }) => {
    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.type === 'product' ? i.id : null,
            courseId:  i.type === 'course'  ? i.id : null,
            price:     i.price,
            qty:       i.qty,
          })),
          shipping,
          total,
          address: {
            name:    shippingInfo.name,
            phone:   shippingInfo.phone,
            city:    shippingInfo.city,
            address: shippingInfo.address,
          },
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '建立訂單失敗')

      clearCart()
      setEcpayHtml(data.html)
      setStep(2)
    } catch (err) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (items.length === 0) return null

  return (
    <div className="max-w-xl mx-auto px-6 py-10">
      <h1 className="font-bebas text-4xl tracking-widest mb-8 text-center">結帳</h1>

      <StepIndicator current={step} />

      {step === 0 && (
        <ShippingStep onNext={handleShippingNext} defaultValues={shippingInfo ?? {}} />
      )}
      {step === 1 && (
        <ReviewStep
          shipping={shippingInfo}
          items={items}
          onBack={() => setStep(0)}
          onConfirm={handleConfirm}
          submitting={submitting}
          freeShippingThreshold={freeShippingThreshold}
          shippingFee={shippingFee}
        />
      )}
      {step === 2 && (
        <RedirectStep htmlForm={ecpayHtml} />
      )}

      {step < 2 && (
        <Link
          href="/cart"
          className="block mt-6 text-center font-space text-xs text-[#E8E8F0]/25
                     hover:text-[#E8E8F0]/50 transition-colors"
        >
          ← 返回購物車
        </Link>
      )}
    </div>
  )
}
