import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
import PermissionGate from '@/components/PermissionGate'

interface Role {
  slug: string
  name: string
  description?: string
}

interface RoleDetail extends Role {
  permissions: Record<string, string[]>
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [rolePermissions, setRolePermissions] = useState<Record<string, Record<string, string[]>>>({})
  const [loading, setLoading] = useState(true)
  const [expandedRole, setExpandedRole] = useState<string | null>(null)

  const loadRoles = async () => {
    setLoading(true)
    try {
      const res = await api.get('/roles')
      setRoles(res.data.data || [])
    } catch {
      toast.error('Failed to load roles')
    } finally {
      setLoading(false)
    }
  }

  const loadRolePermissions = async (slug: string) => {
    if (rolePermissions[slug]) {
      setExpandedRole(expandedRole === slug ? null : slug)
      return
    }
    try {
      const res = await api.get(`/roles/${slug}`)
      const data = res.data.data as RoleDetail
      setRolePermissions((prev) => ({ ...prev, [slug]: data.permissions }))
      setExpandedRole(slug)
    } catch {
      toast.error('Failed to load permissions')
    }
  }

  useEffect(() => {
    loadRoles()
  }, [])

  return (
    <PermissionGate permission="roles:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission to view roles.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Roles</h1>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium">Name</th>
                  <th className="text-left px-4 py-3 font-medium">Slug</th>
                  <th className="text-left px-4 py-3 font-medium">Description</th>
                  <th className="text-right px-4 py-3 font-medium">Permissions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <>
                    <tr key={role.slug} className="border-b hover:bg-muted/50">
                      <td className="px-4 py-3 font-medium">{role.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{role.slug}</td>
                      <td className="px-4 py-3 text-muted-foreground">{role.description || '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => loadRolePermissions(role.slug)}
                          className="text-xs text-primary hover:underline"
                        >
                          {expandedRole === role.slug ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                    {expandedRole === role.slug && rolePermissions[role.slug] && (
                      <tr key={`${role.slug}-perms`}>
                        <td colSpan={4} className="px-4 py-3 bg-muted/20">
                          <div className="space-y-3">
                            {Object.entries(rolePermissions[role.slug]).length === 0 ? (
                              <p className="text-sm text-muted-foreground">No permissions assigned</p>
                            ) : (
                              Object.entries(rolePermissions[role.slug]).map(([resource, actions]) => (
                                <div key={resource}>
                                  <h4 className="text-sm font-medium capitalize mb-1">{resource}</h4>
                                  <div className="flex flex-wrap gap-1.5">
                                    {actions.map((action) => (
                                      <span
                                        key={`${resource}-${action}`}
                                        className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                                      >
                                        {action}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PermissionGate>
  )
}
