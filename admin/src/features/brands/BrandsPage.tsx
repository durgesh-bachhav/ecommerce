import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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

interface Brand {
  _id: string
  name: string
  slug: string
  description?: string
  website?: string
  status: string
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/brands')
      setBrands(res.data.data || [])
    } catch {
      toast.error('Failed to load brands')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // Create
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ name: '', slug: '', description: '', website: '' })
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    if (!createForm.name) { toast.error('Name is required'); return }
    setCreating(true)
    try {
      await api.post('/brands', {
        name: createForm.name,
        slug: createForm.slug || undefined,
        description: createForm.description || undefined,
        website: createForm.website || undefined,
      })
      toast.success('Brand created')
      setCreateOpen(false)
      setCreateForm({ name: '', slug: '', description: '', website: '' })
      load()
    } catch { toast.error('Failed to create brand') }
    finally { setCreating(false) }
  }

  // Edit
  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Brand | null>(null)
  const [editForm, setEditForm] = useState({ name: '', slug: '', description: '', website: '', status: 'active' })
  const [saving, setSaving] = useState(false)

  const openEdit = (brand: Brand) => {
    setEditTarget(brand)
    setEditForm({ name: brand.name, slug: brand.slug, description: brand.description || '', website: brand.website || '', status: brand.status })
    setEditOpen(true)
  }

  const handleEdit = async () => {
    if (!editTarget || !editForm.name) return
    setSaving(true)
    try {
      await api.put(`/brands/${editTarget.slug}`, {
        name: editForm.name,
        slug: editForm.slug || undefined,
        description: editForm.description || undefined,
        website: editForm.website || undefined,
        status: editForm.status,
      })
      toast.success('Brand updated')
      setEditOpen(false)
      setEditTarget(null)
      load()
    } catch { toast.error('Failed to update brand') }
    finally { setSaving(false) }
  }

  // Delete
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/brands/${deleteTarget.slug}`)
      toast.success('Brand deleted')
      setDeleteOpen(false)
      setDeleteTarget(null)
      load()
    } catch { toast.error('Failed to delete brand') }
    finally { setDeleting(false) }
  }

  return (
    <PermissionGate permission="brands:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Brands</h1>
          <PermissionGate permission="brands:create">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Add Brand
            </Button>
          </PermissionGate>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : brands.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No brands yet</TableCell></TableRow>
              ) : brands.map((brand) => (
                <TableRow key={brand._id}>
                  <TableCell className="font-medium">{brand.name}</TableCell>
                  <TableCell className="text-muted-foreground">{brand.slug}</TableCell>
                  <TableCell>
                    <Badge variant={brand.status === 'active' ? 'default' : 'secondary'}>{brand.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon-xs" onClick={() => openEdit(brand)}>
                            <Pencil className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Edit</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon-xs" onClick={() => { setDeleteTarget(brand); setDeleteOpen(true) }}>
                            <Trash2 className="size-3.5 text-destructive" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Delete</TooltipContent>
                      </Tooltip>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Create Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Brand</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Slug (auto if empty)</Label>
                <Input value={createForm.slug} onChange={(e) => setCreateForm({ ...createForm, slug: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input value={createForm.website} onChange={(e) => setCreateForm({ ...createForm, website: e.target.value })} placeholder="https://example.com" />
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

        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={(o) => { if (!o) { setEditOpen(false); setEditTarget(null) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Brand</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Slug</Label>
                <Input value={editForm.slug} onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input value={editForm.website} onChange={(e) => setEditForm({ ...editForm, website: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleEdit} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog open={deleteOpen} onOpenChange={(o) => { if (!o) { setDeleteOpen(false); setDeleteTarget(null) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Brand</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?</p>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleDelete} disabled={deleting}>{deleting ? 'Deleting...' : 'Delete'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGate>
  )
}
