'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('兩次密碼不一致')
      return
    }
    if (form.password.length < 6) {
      setError('密碼至少 6 個字元')
      return
    }

    setLoading(true)

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error || '註冊失敗，請稍後再試')
    } else {
      router.push('/login?registered=1')
    }
  }

  return (
    <div className="min-h-[calc(100vh-70px)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">建立帳號</h1>
          <p className="text-[#E8E8F0]/50 text-sm">加入 Vibe Racer 社群</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg bg-neon2/10 border border-neon2/30 text-neon2 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#E8E8F0]/50 mb-1.5 uppercase tracking-wider">
              名稱
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="您的暱稱"
              className="w-full bg-dark3 border border-white/10 rounded-lg px-4 py-2.5 text-sm
                         placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/50
                         transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-[#E8E8F0]/50 mb-1.5 uppercase tracking-wider">
              Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full bg-dark3 border border-white/10 rounded-lg px-4 py-2.5 text-sm
                         placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/50
                         transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-[#E8E8F0]/50 mb-1.5 uppercase tracking-wider">
              密碼
            </label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="至少 6 個字元"
              className="w-full bg-dark3 border border-white/10 rounded-lg px-4 py-2.5 text-sm
                         placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/50
                         transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs text-[#E8E8F0]/50 mb-1.5 uppercase tracking-wider">
              確認密碼
            </label>
            <input
              type="password"
              required
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              placeholder="••••••••"
              className="w-full bg-dark3 border border-white/10 rounded-lg px-4 py-2.5 text-sm
                         placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/50
                         transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neon text-dark font-semibold py-2.5 rounded-lg
                       hover:bg-neon/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading ? '建立中...' : '建立帳號'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#E8E8F0]/40">
          已有帳號？{' '}
          <Link href="/login" className="text-neon hover:underline">
            立即登入
          </Link>
        </p>
      </div>
    </div>
  )
}
