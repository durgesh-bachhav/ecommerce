import { useSession } from '@/lib/auth-client'

export default function DashboardPage() {
  const { data: session } = useSession()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">
          Welcome, {(session?.user as any)?.firstName || session?.user?.email}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Orders', value: '—', color: 'bg-blue-500' },
          { label: 'Total Products', value: '—', color: 'bg-green-500' },
          { label: 'Total Customers', value: '—', color: 'bg-purple-500' },
          { label: 'Revenue', value: '—', color: 'bg-amber-500' },
        ].map((card) => (
          <div key={card.label} className="rounded-lg border p-4">
            <div className={`h-2 w-2 rounded-full ${card.color} mb-2`} />
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
