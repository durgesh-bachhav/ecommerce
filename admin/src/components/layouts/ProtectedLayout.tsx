import { useSession } from '@/lib/auth-client'
import { Navigate, Outlet } from 'react-router-dom'
import LoaderScreen from '@/components/shared/LoaderScreen'
import { hasAnyRole } from '@/lib/permissions'

const allowedRoles = ['superAdmin', 'admin', 'warehouseStaff', 'support']

export default function ProtectedLayout() {
  const { data: session, isPending } = useSession()

  if (isPending) return <LoaderScreen />
  if (!session?.user?.role) return <Navigate to="/login" replace />
  if (!hasAnyRole(session.user.role, allowedRoles)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}
