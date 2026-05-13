import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminHeader from '@/components/admin/AdminHeader'

export const metadata = { title: 'Admin | Vibe Racer' }
export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }) {
  const session = await auth()

  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/?error=forbidden')
  }

  const user = {
    id:    session.user.id,
    name:  session.user.name  ?? null,
    email: session.user.email ?? '',
  }

  return (
    <div className="flex min-h-screen bg-dark">
      {/* ── Sidebar ──────────────────────────────────── */}
      <div className="print:hidden">
        <AdminSidebar user={user} />
      </div>

      {/* ── Main content ─────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="print:hidden">
          <AdminHeader userName={user.name} userEmail={user.email} />
        </div>

        <main className="flex-1 overflow-auto">
          <div className="max-w-6xl mx-auto px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
