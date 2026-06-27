import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
import { Plus, Pencil, KeyRound, Shield, ShieldOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from '@/components/ui/dialog'
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from '@/components/ui/tooltip'
import PermissionGate from '@/components/PermissionGate'

interface AdminUser {
  id: string
  email: string
  name?: string
  role: string
  banned?: boolean
  banReason?: string | null
}

interface Role {
  slug: string
  name: string
  description?: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Create
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ email: '', password: '', role: '' })
  const [creating, setCreating] = useState(false)

  // Edit role
  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<AdminUser | null>(null)
  const [editRole, setEditRole] = useState('')
  const [savingRole, setSavingRole] = useState(false)

  // Password
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordTarget, setPasswordTarget] = useState<AdminUser | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  // Ban
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadUsers = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin-users', { params: { page, perPage: 10 } })
      setUsers(res.data.data?.records || [])
      setTotalPages(res.data.data?.totalPages || 1)
    } catch { toast.error('Failed to load admin users') }
    finally { setLoading(false) }
  }

  const loadRoles = async () => {
    try {
      const res = await api.get('/roles')
      setRoles((res.data.data || []).filter((r: Role) => r.slug !== 'customer'))
    } catch { toast.error('Failed to load roles') }
  }

  useEffect(() => { loadUsers(); loadRoles() }, [page])

  const handleCreate = async () => {
    if (!createForm.email || !createForm.password || !createForm.role) { toast.error('Please fill in all fields'); return }
    setCreating(true)
    try {
      await api.post('/admin-users', createForm)
      toast.success('Admin user created')
      setCreateOpen(false)
      setCreateForm({ email: '', password: '', role: '' })
      loadUsers()
    } catch { toast.error('Failed to create admin user') }
    finally { setCreating(false) }
  }

  const handleRoleChange = async () => {
    if (!editTarget) return
    setSavingRole(true)
    try {
      await api.put(`/admin-users/${editTarget.id}`, { role: editRole })
      toast.success('Role updated')
      setEditOpen(false)
      setEditTarget(null)
      loadUsers()
    } catch { toast.error('Failed to update role') }
    finally { setSavingRole(false) }
  }

  const handleBanToggle = async (user: AdminUser) => {
    setActionLoading(user.id)
    try {
      await api.post(`/admin-users/${user.id}/${user.banned ? 'unban' : 'ban'}`)
      toast.success(user.banned ? 'User unbanned' : 'User banned')
      loadUsers()
    } catch { toast.error('Failed to update user status') }
    finally { setActionLoading(null) }
  }

  const handleSetPassword = async () => {
    if (!passwordTarget || !newPassword) return
    setSavingPassword(true)
    try {
      await api.post(`/admin-users/${passwordTarget.id}/set-password`, { newPassword })
      toast.success('Password updated')
      setPasswordOpen(false)
      setPasswordTarget(null)
      setNewPassword('')
    } catch { toast.error('Failed to set password') }
    finally { setSavingPassword(false) }
  }

  const getRoleName = (slug: string) => roles.find((r) => r.slug === slug)?.name || slug

  return (
    <PermissionGate permission="user:list" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Users</h1>
          <PermissionGate permission="user:create">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Create Admin
            </Button>
          </PermissionGate>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : users.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No admin users</TableCell></TableRow>
              ) : users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.email}</TableCell>
                  <TableCell>{getRoleName(user.role)}</TableCell>
                  <TableCell>
                    <Badge variant={user.banned ? 'destructive' : 'default'}>
                      {user.banned ? 'Banned' : 'Active'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon-xs" onClick={() => { setEditTarget(user); setEditRole(user.role); setEditOpen(true) }}>
                            <Pencil className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit role</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon-xs" onClick={() => handleBanToggle(user)} disabled={actionLoading === user.id}>
                            {user.banned ? <Shield className="size-3.5" /> : <ShieldOff className="size-3.5" />}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{user.banned ? 'Unban' : 'Ban'}</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon-xs" onClick={() => { setPasswordTarget(user); setPasswordOpen(true) }}>
                            <KeyRound className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Set password</TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="text-sm py-1 text-muted-foreground">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        )}

        {/* Create Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Admin User</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} type="email" />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} type="password" />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={createForm.role} onValueChange={(v) => setCreateForm({ ...createForm, role: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => <SelectItem key={role.slug} value={role.slug}>{role.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleCreate} disabled={creating}>{creating ? 'Creating...' : 'Create'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Role Dialog */}
        <Dialog open={editOpen} onOpenChange={(o) => { if (!o) { setEditOpen(false); setEditTarget(null) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Role</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">User: <strong>{editTarget?.email}</strong></p>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select value={editRole} onValueChange={setEditRole}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => <SelectItem key={role.slug} value={role.slug}>{role.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleRoleChange} disabled={savingRole}>{savingRole ? 'Saving...' : 'Save'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Password Dialog */}
        <Dialog open={passwordOpen} onOpenChange={(o) => { if (!o) { setPasswordOpen(false); setPasswordTarget(null); setNewPassword('') } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Password</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">User: <strong>{passwordTarget?.email}</strong></p>
            <div className="space-y-2">
              <Label>New Password</Label>
              <Input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type="password" />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleSetPassword} disabled={savingPassword || !newPassword}>{savingPassword ? 'Saving...' : 'Save'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGate>
  )
}
