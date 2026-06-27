import React, { useEffect, useState } from 'react'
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

interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  parentId?: string | null
  level: number
  sortOrder: number
  isFeatured: boolean
  status: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/categories')
      setCategories(res.data.data || [])
    } catch {
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const rootCategories = categories.filter((c) => !c.parentId)
  const childrenOf = (parentId: string) => categories.filter((c) => c.parentId === parentId)

  const renderTree = (parentId: string | null, depth = 0): React.ReactNode[] => {
    const items = parentId ? childrenOf(parentId) : rootCategories
    return items.flatMap((cat) => [
      <TableRow key={cat._id}>
        <TableCell style={{ paddingLeft: `${12 + depth * 24}px` }} className="font-medium">{cat.name}</TableCell>
        <TableCell className="text-muted-foreground">{cat.slug}</TableCell>
        <TableCell className="text-muted-foreground max-w-[200px] truncate">{cat.description || '—'}</TableCell>
        <TableCell>
          <Badge variant={cat.status === 'active' ? 'default' : 'secondary'}>{cat.status}</Badge>
        </TableCell>
        <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon-xs" onClick={() => openEdit(cat)}>
                                  <Pencil className="size-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Edit</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon-xs" onClick={() => { setDeleteTarget(cat); setDeleteOpen(true) }}>
                                  <Trash2 className="size-3.5 text-destructive" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Delete</TooltipContent>
                            </Tooltip>
                          </div>
        </TableCell>
      </TableRow>,
      ...renderTree(cat._id, depth + 1),
    ])
  }

  // Create
  const [createOpen, setCreateOpen] = useState(false)
  const [createForm, setCreateForm] = useState({ name: '', slug: '', description: '', parentId: '' })
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    if (!createForm.name) { toast.error('Name is required'); return }
    setCreating(true)
    try {
      await api.post('/categories', {
        name: createForm.name,
        slug: createForm.slug || undefined,
        description: createForm.description || undefined,
        parentId: createForm.parentId || undefined,
      })
      toast.success('Category created')
      setCreateOpen(false)
      setCreateForm({ name: '', slug: '', description: '', parentId: '' })
      load()
    } catch { toast.error('Failed to create category') }
    finally { setCreating(false) }
  }

  // Edit
  const [editOpen, setEditOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Category | null>(null)
  const [editForm, setEditForm] = useState({ name: '', slug: '', description: '', status: 'active' })
  const [saving, setSaving] = useState(false)

  const openEdit = (cat: Category) => {
    setEditTarget(cat)
    setEditForm({ name: cat.name, slug: cat.slug, description: cat.description || '', status: cat.status })
    setEditOpen(true)
  }

  const handleEdit = async () => {
    if (!editTarget || !editForm.name) return
    setSaving(true)
    try {
      await api.put(`/categories/${editTarget.slug}`, {
        name: editForm.name,
        slug: editForm.slug || undefined,
        description: editForm.description || undefined,
        status: editForm.status,
      })
      toast.success('Category updated')
      setEditOpen(false)
      setEditTarget(null)
      load()
    } catch { toast.error('Failed to update category') }
    finally { setSaving(false) }
  }

  // Delete
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/categories/${deleteTarget.slug}`)
      toast.success('Category deleted')
      setDeleteOpen(false)
      setDeleteTarget(null)
      load()
    } catch { toast.error('Failed to delete category') }
    finally { setDeleting(false) }
  }

  const selectableParents = categories.filter((c) => c.status === 'active')

  return (
    <PermissionGate permission="categories:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Categories</h1>
          <PermissionGate permission="categories:create">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus /> Add Category
            </Button>
          </PermissionGate>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : categories.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No categories yet</TableCell></TableRow>
              ) : renderTree(null)}
            </TableBody>
          </Table>
        </div>

        {/* Create Dialog */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Category</DialogTitle>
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
                <Label>Parent Category</Label>
                <Select value={createForm.parentId} onValueChange={(v) => setCreateForm({ ...createForm, parentId: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="None (root)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None (root category)</SelectItem>
                    {selectableParents.map((c) => <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>)}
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

        {/* Edit Dialog */}
        <Dialog open={editOpen} onOpenChange={(o) => { if (!o) { setEditOpen(false); setEditTarget(null) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Category</DialogTitle>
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
        <Dialog open={deleteOpen || !!deleteTarget} onOpenChange={(o) => { if (!o) { setDeleteOpen(false); setDeleteTarget(null) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Category</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
            </p>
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
