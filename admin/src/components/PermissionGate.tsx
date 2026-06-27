import { useSession } from '@/lib/auth-client'
import { hasPermission } from '@/lib/permissions'
import { useMemo } from 'react'

interface PermissionGateProps {
  permission: string
  children: React.ReactNode
  fallback?: React.ReactNode
}

export default function PermissionGate({ permission, children, fallback = null }: PermissionGateProps) {
  const { data: session } = useSession()

  const allowed = useMemo(() => {
    if (!session?.user?.role) return false
    return hasPermission(session.user.role, permission)
  }, [permission, session])

  return allowed ? <>{children}</> : <>{fallback}</>
}
