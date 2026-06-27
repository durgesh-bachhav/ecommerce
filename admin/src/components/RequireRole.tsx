import { Navigate } from 'react-router-dom'
import { useSession } from '@/lib/auth-client'

export default function RequireRole({ role, children }: { role: string; children: React.ReactNode }) {
  const { data: session, isPending } = useSession()

  if (isPending) return null
  if (session?.user?.role !== role) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
