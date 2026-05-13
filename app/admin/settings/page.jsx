import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import SettingsClient from '@/components/admin/SettingsClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '網站設定 | Admin' }

export default async function AdminSettingsPage() {
  const session = await auth()

  const [config, admins] = await Promise.all([
    prisma.siteConfig.upsert({
      where:  { id: 'main' },
      update: {},
      create: { id: 'main' },
    }),
    prisma.user.findMany({
      where:   { role: 'ADMIN' },
      select:  { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  const serialized = {
    config,
    admins: admins.map((a) => ({
      ...a,
      createdAt: a.createdAt.toISOString(),
    })),
    currentUserId: session?.user?.id ?? null,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">網站設定</h1>
        <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">
          管理網站全域設定、管理員帳號與通知規則
        </p>
      </div>

      <SettingsClient
        config={serialized.config}
        admins={serialized.admins}
        currentUserId={serialized.currentUserId}
      />
    </div>
  )
}
