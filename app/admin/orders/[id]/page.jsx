import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { prisma } from '@/lib/prisma'
import OrderDetailActions from '@/components/admin/OrderDetailActions'

export async function generateMetadata({ params }) {
  const { id } = await params
  return { title: `訂單 #${id.slice(-8).toUpperCase()} | Admin` }
}

const STATUS_CFG = {
  PENDING:   { label: '待付款', cls: 'bg-white/5 text-[#E8E8F0]/40' },
  PAID:      { label: '已付款', cls: 'bg-yellow/15 text-yellow' },
  SHIPPING:  { label: '配送中', cls: 'bg-blue-500/15 text-blue-400' },
  DONE:      { label: '已完成', cls: 'bg-neon/15 text-neon' },
  CANCELLED: { label: '已取消', cls: 'bg-red-500/15 text-red-400' },
}

export default async function OrderDetailPage({ params }) {
  const { id } = await params

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user:  { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, images: true } },
          course:  { select: { id: true, name: true } },
        },
      },
    },
  })
  if (!order) notFound()

  const cfg     = STATUS_CFG[order.status] ?? STATUS_CFG.PENDING
  const address = (order.address ?? {})

  // Serialize dates and JSON for Client Component
  const serialized = {
    ...order,
    createdAt: order.createdAt.toISOString(),
    paidAt:    order.paidAt?.toISOString() ?? null,
    items: order.items.map((item) => ({
      ...item,
      product: item.product
        ? { ...item.product, images: Array.isArray(item.product.images) ? item.product.images : [] }
        : null,
    })),
  }

  const subtotal = order.items.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <>
      {/* ── Print styles ───────────────────────────────────────────────────── */}
      <style>{`
        @media print {
          body { background: #fff !important; color: #000 !important; }
          .print-hidden { display: none !important; }
        }
      `}</style>

      <div className="space-y-6">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="print:hidden">
          <nav className="flex items-center gap-2 font-space text-[10px] text-[#E8E8F0]/30 mb-3">
            <Link href="/admin/orders" className="hover:text-[#E8E8F0]/60 transition-colors">
              訂單管理
            </Link>
            <span>/</span>
            <span className="text-[#E8E8F0]/60">#{id.slice(-10).toUpperCase()}</span>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">
            訂單 #{id.slice(-10).toUpperCase()}
          </h1>
          <span className={`font-space text-xs px-3 py-1 rounded-lg uppercase ${cfg.cls}`}>
            {cfg.label}
          </span>
        </div>
        <p className="font-space text-xs text-[#E8E8F0]/30 -mt-4">
          建立於 {order.createdAt.toLocaleDateString('zh-TW', {
            year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
          })}
        </p>

        {/* ── Two-column layout ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Left: items + tracking ─────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-4">

            {/* Items table */}
            <div className="rounded-2xl border border-white/5 bg-dark2 overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">訂購商品</h2>
              </div>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['', '商品', '單價', '數量', '小計'].map((h) => (
                      <th key={h}
                        className="text-left font-space text-[10px] text-[#E8E8F0]/25 uppercase tracking-wider px-5 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => {
                    const name   = item.product?.name ?? item.course?.name ?? '—'
                    const images = Array.isArray(item.product?.images) ? item.product.images : []
                    const img    = images[0] ?? null
                    return (
                      <tr key={item.id} className="border-b border-white/5 last:border-0">
                        <td className="px-5 py-4 w-14">
                          <div className="w-10 h-10 rounded-lg bg-dark3 border border-white/5 flex items-center justify-center overflow-hidden shrink-0">
                            {img ? (
                              <Image src={img} alt={name} width={40} height={40} className="object-cover w-full h-full" />
                            ) : (
                              <span className="text-base">{item.course ? '🎓' : '📦'}</span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <p className="text-sm text-[#E8E8F0]/80">{name}</p>
                          {item.course && (
                            <p className="font-space text-[10px] text-[#E8E8F0]/30 mt-0.5">線上課程</p>
                          )}
                        </td>
                        <td className="px-5 py-4 font-space text-xs text-[#E8E8F0]/50 whitespace-nowrap">
                          NT${item.price.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 font-space text-xs text-[#E8E8F0]/50">
                          × {item.qty}
                        </td>
                        <td className="px-5 py-4 font-space text-sm text-neon2 whitespace-nowrap">
                          NT${(item.price * item.qty).toLocaleString()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {/* Totals */}
              <div className="px-5 py-4 border-t border-white/10 space-y-2">
                <div className="flex justify-between font-space text-xs text-[#E8E8F0]/40">
                  <span>商品小計</span>
                  <span>NT${subtotal.toLocaleString()}</span>
                </div>
                {order.shipping > 0 && (
                  <div className="flex justify-between font-space text-xs text-[#E8E8F0]/40">
                    <span>運費</span>
                    <span>NT${order.shipping.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-bebas text-xl tracking-widest text-neon2 pt-1 border-t border-white/5">
                  <span>總計</span>
                  <span>NT${order.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Shipping / tracking info (if available) */}
            {(order.shippingCompany || order.trackingNumber) && (
              <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-5">
                <h3 className="font-bebas text-lg tracking-widest text-blue-400 mb-3">物流資訊</h3>
                <dl className="space-y-2.5">
                  {order.shippingCompany && (
                    <div className="flex items-baseline gap-3">
                      <dt className="font-space text-[10px] text-[#E8E8F0]/30 w-16 shrink-0">物流公司</dt>
                      <dd className="font-space text-xs text-[#E8E8F0]/70">{order.shippingCompany}</dd>
                    </div>
                  )}
                  {order.trackingNumber && (
                    <div className="flex items-baseline gap-3">
                      <dt className="font-space text-[10px] text-[#E8E8F0]/30 w-16 shrink-0">追蹤號碼</dt>
                      <dd className="font-space text-sm text-blue-300 font-bold tracking-wider">{order.trackingNumber}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

          </div>

          {/* ── Right: info + actions ──────────────────────────────────── */}
          <div className="space-y-4">

            {/* Recipient info */}
            <div className="rounded-2xl border border-white/5 bg-dark2 p-5">
              <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-4">收件資訊</h2>
              <dl className="space-y-3">
                <div>
                  <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">帳號</dt>
                  <dd className="text-sm text-[#E8E8F0]/70">{order.user?.name ?? '—'}</dd>
                  <dd className="font-space text-[10px] text-[#E8E8F0]/30 mt-0.5">{order.user?.email}</dd>
                </div>
                {address.name && (
                  <div>
                    <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">收件人</dt>
                    <dd className="text-sm text-[#E8E8F0]/70">{address.name}</dd>
                  </div>
                )}
                {address.phone && (
                  <div>
                    <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">聯絡電話</dt>
                    <dd className="font-space text-xs text-[#E8E8F0]/70">{address.phone}</dd>
                  </div>
                )}
                {(address.city || address.district || address.address) && (
                  <div>
                    <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">寄送地址</dt>
                    <dd className="text-sm text-[#E8E8F0]/70 leading-relaxed">
                      {[address.city, address.district, address.address].filter(Boolean).join(' ')}
                    </dd>
                  </div>
                )}
                {!address.name && !address.phone && !address.city && (
                  <p className="font-space text-[10px] text-[#E8E8F0]/25">尚無收件資訊</p>
                )}
              </dl>
            </div>

            {/* Payment info */}
            <div className="rounded-2xl border border-white/5 bg-dark2 p-5">
              <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-4">付款資訊</h2>
              <dl className="space-y-3">
                <div>
                  <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">付款方式</dt>
                  <dd className="font-space text-xs text-[#E8E8F0]/70">綠界 ECPay</dd>
                </div>
                {order.paymentId && (
                  <div>
                    <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">綠界交易編號</dt>
                    <dd className="font-space text-[10px] text-[#E8E8F0]/60 break-all">{order.paymentId}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">付款時間</dt>
                  <dd className="font-space text-xs text-[#E8E8F0]/70">
                    {order.paidAt
                      ? order.paidAt.toLocaleDateString('zh-TW', {
                          year: 'numeric', month: 'long', day: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })
                      : '尚未付款'}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Interactive actions (Client Component) */}
            <OrderDetailActions order={serialized} />

          </div>
        </div>
      </div>
    </>
  )
}
