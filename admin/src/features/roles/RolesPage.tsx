import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
import { ChevronDown, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'
import {
  Collapsible, CollapsibleTrigger, CollapsibleContent,
} from '@/components/ui/collapsible'
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from '@/components/ui/tooltip'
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

  const loadRoles = async () => {
    setLoading(true)
    try {
      const res = await api.get('/roles')
      setRoles(res.data.data || [])
    } catch { toast.error('Failed to load roles') }
    finally { setLoading(false) }
  }

  const loadRolePermissions = async (slug: string) => {
    if (rolePermissions[slug]) return
    try {
      const res = await api.get(`/roles/${slug}`)
      const data = res.data.data as RoleDetail
      setRolePermissions((prev) => ({ ...prev, [slug]: data.permissions }))
    } catch { toast.error('Failed to load permissions') }
  }

  useEffect(() => { loadRoles() }, [])

  return (
    <PermissionGate permission="roles:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Roles & Permissions</h1>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8"></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Description</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : roles.map((role) => (
                <CollapsibleRow
                  key={role.slug}
                  role={role}
                  permissions={rolePermissions[role.slug]}
                  onLoadPermissions={() => loadRolePermissions(role.slug)}
                />
              ))}
            </TableBody>
          </Table>
        </div>

        {!loading && roles.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-8">No roles found</p>
        )}
      </div>
    </PermissionGate>
  )
}

function CollapsibleRow({
  role,
  permissions,
  onLoadPermissions,
}: {
  role: Role
  permissions?: Record<string, string[]>
  onLoadPermissions: () => void
}) {
  const [open, setOpen] = useState(false)
  const hasPermissions = Boolean(permissions && Object.keys(permissions).length > 0)

  return (
    <Collapsible asChild open={open} onOpenChange={(o) => { setOpen(o); if (o && !permissions) onLoadPermissions() }}>
      <>
        <TableRow className={open ? 'border-b-0' : ''}>
          <TableCell>
            <CollapsibleTrigger asChild>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon-xs">
                    {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{open ? 'Collapse' : 'Expand'}</TooltipContent>
              </Tooltip>
            </CollapsibleTrigger>
          </TableCell>
          <TableCell className="font-medium">{role.name}</TableCell>
          <TableCell className="text-muted-foreground">{role.slug}</TableCell>
          <TableCell className="text-muted-foreground">{role.description || '—'}</TableCell>
        </TableRow>
        <CollapsibleContent asChild>
          <>
            <TableRow>
              <TableCell colSpan={4} className="bg-muted/20 p-4">
                {!permissions ? (
                  <p className="text-sm text-muted-foreground">Loading permissions...</p>
                ) : !hasPermissions ? (
                  <p className="text-sm text-muted-foreground">No permissions assigned</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(permissions).map(([resource, actions]) => (
                      <div key={resource}>
                        <h4 className="text-sm font-medium capitalize mb-1.5">{resource}</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {actions.map((action) => (
                            <Badge key={`${resource}-${action}`} variant="secondary">{action}</Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TableCell>
            </TableRow>
          </>
        </CollapsibleContent>
      </>
    </Collapsible>
  )
}
