import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
import PermissionGate from '@/components/PermissionGate'

interface AdminUser {
  id: string
  email: string
  name?: string
  role: string
  banned?: boolean
  banReason?: string | null
  status?: string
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

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createForm, setCreateForm] = useState({ email: '', password: '', role: '' })
  const [creating, setCreating] = useState(false)

  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [editingRole, setEditingRole] = useState('')
  const [savingRole, setSavingRole] = useState(false)

  const [passwordModal, setPasswordModal] = useState<{ userId: string; email: string } | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadUsers = async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin-users', { params: { page, perPage: 10 } })
      setUsers(res.data.data?.records || [])
      setTotalPages(res.data.data?.totalPages || 1)
    } catch {
      toast.error('Failed to load admin users')
    } finally {
      setLoading(false)
    }
  }

  const loadRoles = async () => {
    try {
      const res = await api.get('/roles')
      setRoles((res.data.data || []).filter((r: Role) => r.slug !== 'customer'))
    } catch {
      toast.error('Failed to load roles')
    }
  }

  useEffect(() => {
    loadUsers()
    loadRoles()
  }, [page])

  const handleCreate = async () => {
    if (!createForm.email || !createForm.password || !createForm.role) {
      toast.error('Please fill in all fields')
      return
    }
    setCreating(true)
    try {
      await api.post('/admin-users', createForm)
      toast.success('Admin user created')
      setShowCreateForm(false)
      setCreateForm({ email: '', password: '', role: '' })
      loadUsers()
    } catch {
      toast.error('Failed to create admin user')
    } finally {
      setCreating(false)
    }
  }

  const handleRoleChange = async (userId: string, role: string) => {
    setSavingRole(true)
    try {
      await api.put(`/admin-users/${userId}`, { role })
      toast.success('Role updated')
      setEditingUserId(null)
      loadUsers()
    } catch {
      toast.error('Failed to update role')
    } finally {
      setSavingRole(false)
    }
  }

  const handleBanToggle = async (userId: string, currentlyBanned: boolean) => {
    setActionLoading(userId)
    try {
      await api.post(`/admin-users/${userId}/${currentlyBanned ? 'unban' : 'ban'}`)
      toast.success(currentlyBanned ? 'User unbanned' : 'User banned')
      loadUsers()
    } catch {
      toast.error('Failed to update user status')
    } finally {
      setActionLoading(null)
    }
  }

  const handleSetPassword = async () => {
    if (!passwordModal || !newPassword) return
    setSavingPassword(true)
    try {
      await api.post(`/admin-users/${passwordModal.userId}/set-password`, { newPassword })
      toast.success('Password updated')
      setPasswordModal(null)
      setNewPassword('')
    } catch {
      toast.error('Failed to set password')
    } finally {
      setSavingPassword(false)
    }
  }

  const getRoleName = (slug: string) => roles.find((r) => r.slug === slug)?.name || slug

  return (
    <PermissionGate permission="user:list" fallback={<p className="text-sm text-muted-foreground">You don't have permission to view admin users.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Users</h1>
          <PermissionGate permission="user:create">
            <button
              onClick={() => setShowCreateForm(true)}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create Admin
            </button>
          </PermissionGate>
        </div>

        {showCreateForm && (
          <div className="rounded-md border p-4 space-y-4 max-w-md">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <input
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
                type="email"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <input
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
                type="password"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <select
                value={createForm.role}
                onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                className="w-full rounded-md border px-3 py-2 text-sm"
              >
                <option value="">Select a role</option>
                {roles.map((role) => (
                  <option key={role.slug} value={role.slug}>{role.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                disabled={creating}
                className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create'}
              </button>
              <button
                onClick={() => { setShowCreateForm(false); setCreateForm({ email: '', password: '', role: '' }) }}
                className="rounded-md border px-4 py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Role</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b">
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">
                      {editingUserId === user.id ? (
                        <div className="flex items-center gap-2">
                          <select
                            value={editingRole}
                            onChange={(e) => setEditingRole(e.target.value)}
                            className="rounded-md border px-2 py-1 text-xs"
                          >
                            {roles.map((role) => (
                              <option key={role.slug} value={role.slug}>{role.name}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => handleRoleChange(user.id, editingRole)}
                            disabled={savingRole}
                            className="text-xs text-primary hover:underline disabled:opacity-50"
                          >
                            {savingRole ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="text-xs text-muted-foreground hover:underline"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <span>{getRoleName(user.role)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${user.banned ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {user.banned ? 'Banned' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => { setEditingUserId(user.id); setEditingRole(user.role) }}
                        className="text-xs text-primary hover:underline mr-3"
                      >
                        Edit Role
                      </button>
                      <button
                        onClick={() => handleBanToggle(user.id, !!user.banned)}
                        disabled={actionLoading === user.id}
                        className="text-xs text-primary hover:underline mr-3 disabled:opacity-50"
                      >
                        {actionLoading === user.id ? '...' : user.banned ? 'Unban' : 'Ban'}
                      </button>
                      <button
                        onClick={() => setPasswordModal({ userId: user.id, email: user.email })}
                        className="text-xs text-primary hover:underline"
                      >
                        Set Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="text-sm px-3 py-1 border rounded hover:bg-accent disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm py-1">Page {page} of {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="text-sm px-3 py-1 border rounded hover:bg-accent disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}

        {passwordModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-lg p-6 w-full max-w-md space-y-4">
              <h2 className="text-lg font-semibold">Set Password</h2>
              <p className="text-sm text-muted-foreground">User: {passwordModal.email}</p>
              <div className="space-y-2">
                <label className="text-sm font-medium">New Password</label>
                <input
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-md border px-3 py-2 text-sm"
                  type="password"
                  autoFocus
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => { setPasswordModal(null); setNewPassword('') }}
                  className="rounded-md border px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSetPassword}
                  disabled={savingPassword || !newPassword}
                  className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
                >
                  {savingPassword ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PermissionGate>
  )
}
