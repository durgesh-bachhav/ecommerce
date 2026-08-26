import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '@/lib/api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, ChevronDown, ChevronRight, PlusCircle, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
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

interface Brand { _id: string; name: string }
interface Category { _id: string; name: string }

interface OptionValue {
  _id?: string
  label: string
  value: string
  colorCode?: string
  image?: string
  position?: number
}

interface Option {
  _id: string
  name: string
  slug: string
  type: string
  position: number
  values: OptionValue[]
}

interface Variant {
  _id: string
  sku: string
  optionValueIds: string[]
  price: number
  comparePrice?: number
  costPrice?: number
  weight?: number
  isDefault: boolean
  status: string
}

interface MediaItem {
  _id: string
  variantId?: string
  type: string
  url: string
  alt?: string
  sortOrder: number
  isPrimary: boolean
}

function SectionToggle({ label, count, open, onToggle }: { label: string; count: number; open: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} className="flex items-center gap-2 text-lg font-semibold hover:text-primary transition-colors">
      {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
      {label} <span className="text-sm font-normal text-muted-foreground">({count})</span>
    </button>
  )
}

export default function ProductFormPage() {
  const { slug } = useParams()
  const isEdit = Boolean(slug)
  const navigate = useNavigate()
  const displaySlug = slug

  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: '', slug: '', brandId: '', shortDescription: '', description: '', status: 'draft', categoryIds: [] as string[],
  })

  // ---- Options ----
  const [options, setOptions] = useState<Option[]>([])
  const [loadingOptions, setLoadingOptions] = useState(false)
  const [showOptions, setShowOptions] = useState(true)
  const [showCreateOption, setShowCreateOption] = useState(false)
  const [createOptionForm, setCreateOptionForm] = useState({ name: '', type: 'text', values: [] as { label: string; value: string; colorCode?: string }[] })
  const [creatingOption, setCreatingOption] = useState(false)
  const [editOptionTarget, setEditOptionTarget] = useState<Option | null>(null)
  const [editOptionForm, setEditOptionForm] = useState({ name: '', type: 'text', values: [] as { label: string; value: string; colorCode?: string }[] })
  const [savingOption, setSavingOption] = useState(false)
  const [deleteOptionTarget, setDeleteOptionTarget] = useState<Option | null>(null)
  const [deletingOption, setDeletingOption] = useState(false)

  // ---- Variants ----
  const [variants, setVariants] = useState<Variant[]>([])
  const [loadingVariants, setLoadingVariants] = useState(false)
  const [showVariants, setShowVariants] = useState(true)
  const [showCreateVariant, setShowCreateVariant] = useState(false)
  const [createVariantForm, setCreateVariantForm] = useState({ sku: '', price: '', comparePrice: '', costPrice: '', weight: '', stock: '', isDefault: false, status: 'active', optionValueIds: [] as string[] })
  const [creatingVariant, setCreatingVariant] = useState(false)
  const [editVariantTarget, setEditVariantTarget] = useState<Variant | null>(null)
  const [editVariantForm, setEditVariantForm] = useState({ sku: '', price: '', comparePrice: '', costPrice: '', weight: '', stock: '', isDefault: false, status: 'active', optionValueIds: [] as string[] })
  const [savingVariant, setSavingVariant] = useState(false)
  const [deleteVariantTarget, setDeleteVariantTarget] = useState<Variant | null>(null)
  const [deletingVariant, setDeletingVariant] = useState(false)

  // ---- Media ----
  const [media, setMedia] = useState<MediaItem[]>([])
  const [loadingMedia, setLoadingMedia] = useState(false)
  const [showMedia, setShowMedia] = useState(true)
  const [showCreateMedia, setShowCreateMedia] = useState(false)
  const [createMediaForm, setCreateMediaForm] = useState({ url: '', type: 'image', alt: '', sortOrder: '0', isPrimary: false, variantId: '' })
  const [creatingMedia, setCreatingMedia] = useState(false)
  const [editMediaTarget, setEditMediaTarget] = useState<MediaItem | null>(null)
  const [editMediaForm, setEditMediaForm] = useState({ alt: '', sortOrder: '0', isPrimary: false })
  const [savingMedia, setSavingMedia] = useState(false)
  const [deleteMediaTarget, setDeleteMediaTarget] = useState<MediaItem | null>(null)
  const [deletingMedia, setDeletingMedia] = useState(false)

  // ---- Data Loading ----

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [brandRes, catRes] = await Promise.all([api.get('/brands'), api.get('/categories')])
        setBrands(brandRes.data.data || [])
        setCategories(catRes.data.data || [])
      } catch { toast.error('Failed to load brands/categories') }
    }
    loadMeta()
  }, [])

  const loadOptions = async () => {
    if (!displaySlug) return
    setLoadingOptions(true)
    try {
      const res = await api.get(`/products/${displaySlug}/options`)
      setOptions(res.data.data || [])
    } catch { toast.error('Failed to load options') }
    finally { setLoadingOptions(false) }
  }

  const loadVariants = async () => {
    if (!displaySlug) return
    setLoadingVariants(true)
    try {
      const res = await api.get(`/products/${displaySlug}/variants`)
      setVariants(res.data.data || [])
    } catch { toast.error('Failed to load variants') }
    finally { setLoadingVariants(false) }
  }

  const loadMedia = async () => {
    if (!displaySlug) return
    setLoadingMedia(true)
    try {
      const res = await api.get(`/products/${displaySlug}/media`)
      setMedia(res.data.data || [])
    } catch { toast.error('Failed to load media') }
    finally { setLoadingMedia(false) }
  }

  useEffect(() => {
    if (!isEdit || !displaySlug) return
    const loadProduct = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/products/${displaySlug}`)
        const p = res.data.data
        if (!p) { toast.error('Product not found'); return }
        setForm({
          name: p.name || '', slug: p.slug || '', brandId: p.brandId?._id || '',
          shortDescription: p.shortDescription || '', description: p.description || '',
          status: p.status || 'draft',
          categoryIds: p.categoryIds?.map((c: any) => typeof c === 'string' ? c : c._id) || [],
        })
        setOptions(p.options || [])
        setVariants(p.variants || [])
        setMedia(p.media || [])
      } catch { toast.error('Failed to load product') }
      finally { setLoading(false) }
    }
    loadProduct()
  }, [displaySlug, isEdit])

  // ---- Basic Form ----

  const handleSubmit = async () => {
    if (!form.name) { toast.error('Name is required'); return }
    setSaving(true)
    const payload: Record<string, any> = {}
    for (const [k, v] of Object.entries(form)) {
      if (v === '' || v === '__none__') continue
      if (Array.isArray(v) && v.length === 0) continue
      payload[k] = v
    }
    try {
      if (isEdit) {
        await api.put(`/products/${displaySlug}`, payload)
        toast.success('Product updated')
      } else {
        const res = await api.post('/products', payload)
        const created = res.data.data
        navigate(`/products/${created.slug}/edit`)
        return
      }
    } catch { toast.error(isEdit ? 'Failed to update product' : 'Failed to create product') }
    finally { setSaving(false) }
  }

  const toggleCategory = (id: string) => {
    setForm((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(id) ? prev.categoryIds.filter((c) => c !== id) : [...prev.categoryIds, id],
    }))
  }

  // ---- Options CRUD ----

  const handleCreateOption = async () => {
    if (!createOptionForm.name) { toast.error('Option name is required'); return }
    if (createOptionForm.values.length === 0) { toast.error('At least one value is required'); return }
    setCreatingOption(true)
    try {
      await api.post(`/products/${displaySlug}/options`, {
        name: createOptionForm.name, type: createOptionForm.type,
        values: createOptionForm.values.map((v) => ({
          ...v, position: createOptionForm.values.indexOf(v),
        })),
      })
      toast.success('Option created')
      setShowCreateOption(false)
      setCreateOptionForm({ name: '', type: 'text', values: [] })
      loadOptions()
    } catch { toast.error('Failed to create option') }
    finally { setCreatingOption(false) }
  }

  const handleEditOption = async () => {
    if (!editOptionTarget || !editOptionForm.name) return
    setSavingOption(true)
    try {
      const payload: Record<string, any> = { name: editOptionForm.name, type: editOptionForm.type }
      if (editOptionForm.values.length > 0) {
        payload.values = editOptionForm.values.map((v, i) => ({ ...v, position: i }))
      }
      await api.put(`/products/${displaySlug}/options/${editOptionTarget._id}`, payload)
      toast.success('Option updated')
      setEditOptionTarget(null)
      loadOptions()
    } catch { toast.error('Failed to update option') }
    finally { setSavingOption(false) }
  }

  const handleDeleteOption = async () => {
    if (!deleteOptionTarget) return
    setDeletingOption(true)
    try {
      await api.delete(`/products/${displaySlug}/options/${deleteOptionTarget._id}`)
      toast.success('Option deleted')
      setDeleteOptionTarget(null)
      loadOptions()
      loadVariants()
    } catch { toast.error('Failed to delete option') }
    finally { setDeletingOption(false) }
  }

  // ---- Inline Option Value Management ----

  const [addingValueForOption, setAddingValueForOption] = useState<string | null>(null)
  const [newValueLabel, setNewValueLabel] = useState('')

  const handleAddOptionValue = async (optionId: string) => {
    if (!newValueLabel.trim()) return
    const opt = options.find((o) => o._id === optionId)
    if (!opt) return
    const slug = newValueLabel.toLowerCase().replace(/\s+/g, '-')
    const newVal = { label: newValueLabel.trim(), value: slug, position: opt.values.length }
    try {
      await api.put(`/products/${displaySlug}/options/${optionId}`, {
        values: [...opt.values.map((v) => ({ label: v.label, value: v.value, colorCode: v.colorCode, position: v.position })), newVal],
      })
      toast.success('Value added')
      setNewValueLabel('')
      setAddingValueForOption(null)
      loadOptions()
    } catch { toast.error('Failed to add value') }
  }

  const handleRemoveOptionValue = async (optionId: string, valueId: string) => {
    const opt = options.find((o) => o._id === optionId)
    if (!opt) return
    const remaining = opt.values.filter((v) => v._id !== valueId)
    try {
      await api.put(`/products/${displaySlug}/options/${optionId}`, {
        values: remaining.map((v) => ({ label: v.label, value: v.value, colorCode: v.colorCode, position: v.position })),
      })
      toast.success('Value removed')
      loadOptions()
    } catch { toast.error('Failed to remove value') }
  }

  const addOptionValueRow = () => {
    setCreateOptionForm((prev) => ({
      ...prev, values: [...prev.values, { label: '', value: '' }],
    }))
  }

  const updateOptionValue = (index: number, field: string, val: string) => {
    setCreateOptionForm((prev) => {
      const values = [...prev.values]
      values[index] = { ...values[index], [field]: val }
      if (field === 'label' && !values[index].value) values[index].value = val.toLowerCase().replace(/\s+/g, '-')
      return { ...prev, values }
    })
  }

  const removeOptionValue = (index: number) => {
    setCreateOptionForm((prev) => ({ ...prev, values: prev.values.filter((_, i) => i !== index) }))
  }

  // ---- Variants CRUD ----

  const toggleVariantOptionValue = (valueId: string) => {
    setCreateVariantForm((prev) => ({
      ...prev,
      optionValueIds: prev.optionValueIds.includes(valueId)
        ? prev.optionValueIds.filter((id) => id !== valueId)
        : [...prev.optionValueIds, valueId],
    }))
  }

  const handleCreateVariant = async () => {
    if (!createVariantForm.sku || !createVariantForm.price) { toast.error('SKU and Price are required'); return }
    setCreatingVariant(true)
    try {
      await api.post(`/products/${displaySlug}/variants`, {
        sku: createVariantForm.sku,
        price: Number(createVariantForm.price),
        comparePrice: createVariantForm.comparePrice ? Number(createVariantForm.comparePrice) : undefined,
        costPrice: createVariantForm.costPrice ? Number(createVariantForm.costPrice) : undefined,
        weight: createVariantForm.weight ? Number(createVariantForm.weight) : undefined,
        stock: Number(createVariantForm.stock),
        isDefault: createVariantForm.isDefault,
        status: createVariantForm.status,
        optionValueIds: createVariantForm.optionValueIds,
      })
      toast.success('Variant created')
      setShowCreateVariant(false)
      setCreateVariantForm({ sku: '', price: '', comparePrice: '', costPrice: '', weight: '', stock: '', isDefault: false, status: 'active', optionValueIds: [] })
      loadVariants()
    } catch { toast.error('Failed to create variant') }
    finally { setCreatingVariant(false) }
  }

  const handleEditVariant = async () => {
    if (!editVariantTarget) return
    setSavingVariant(true)
    try {
      const payload: Record<string, any> = {
        sku: editVariantForm.sku || undefined,
        price: editVariantForm.price ? Number(editVariantForm.price) : undefined,
        comparePrice: editVariantForm.comparePrice ? Number(editVariantForm.comparePrice) : undefined,
        costPrice: editVariantForm.costPrice ? Number(editVariantForm.costPrice) : undefined,
        weight: editVariantForm.weight ? Number(editVariantForm.weight) : undefined,
        stock: editVariantForm.stock ? Number(editVariantForm.stock) : undefined,
        isDefault: editVariantForm.isDefault,
        status: editVariantForm.status,
        optionValueIds: editVariantForm.optionValueIds,
      }
      await api.put(`/products/${displaySlug}/variants/${editVariantTarget._id}`, payload)
      toast.success('Variant updated')
      setEditVariantTarget(null)
      loadVariants()
    } catch { toast.error('Failed to update variant') }
    finally { setSavingVariant(false) }
  }

  const handleDeleteVariant = async () => {
    if (!deleteVariantTarget) return
    setDeletingVariant(true)
    try {
      await api.delete(`/products/${displaySlug}/variants/${deleteVariantTarget._id}`)
      toast.success('Variant deleted')
      setDeleteVariantTarget(null)
      loadVariants()
    } catch { toast.error('Failed to delete variant') }
    finally { setDeletingVariant(false) }
  }

  // ---- Media CRUD ----

  const handleCreateMedia = async () => {
    if (!createMediaForm.url) { toast.error('URL is required'); return }
    setCreatingMedia(true)
    try {
      await api.post(`/products/${displaySlug}/media`, {
        url: createMediaForm.url,
        type: createMediaForm.type,
        alt: createMediaForm.alt || undefined,
        sortOrder: Number(createMediaForm.sortOrder),
        isPrimary: createMediaForm.isPrimary,
        variantId: createMediaForm.variantId === '__all__' || !createMediaForm.variantId ? undefined : createMediaForm.variantId,
      })
      toast.success('Media added')
      setShowCreateMedia(false)
      setCreateMediaForm({ url: '', type: 'image', alt: '', sortOrder: '0', isPrimary: false, variantId: '' })
      loadMedia()
    } catch { toast.error('Failed to add media') }
    finally { setCreatingMedia(false) }
  }

  const handleEditMedia = async () => {
    if (!editMediaTarget) return
    setSavingMedia(true)
    try {
      await api.put(`/products/${displaySlug}/media/${editMediaTarget._id}`, {
        alt: editMediaForm.alt || undefined,
        sortOrder: Number(editMediaForm.sortOrder),
        isPrimary: editMediaForm.isPrimary,
      })
      toast.success('Media updated')
      setEditMediaTarget(null)
      loadMedia()
    } catch { toast.error('Failed to update media') }
    finally { setSavingMedia(false) }
  }

  const handleDeleteMedia = async () => {
    if (!deleteMediaTarget) return
    setDeletingMedia(true)
    try {
      await api.delete(`/products/${displaySlug}/media/${deleteMediaTarget._id}`)
      toast.success('Media removed')
      setDeleteMediaTarget(null)
      loadMedia()
    } catch { toast.error('Failed to remove media') }
    finally { setDeletingMedia(false) }
  }

  // ---- Render helpers ----

  const getOptionValueLabel = (id: string) => {
    for (const opt of options) {
      const found = opt.values.find((v) => v._id === id)
      if (found) return `${opt.name}: ${found.label}`
    }
    return id
  }

  // ---- Render ----

  const permission = isEdit ? 'products:update' : 'products:create'

  return (
    <PermissionGate permission={permission} fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="max-w-4xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{isEdit ? `Edit: ${form.name}` : 'Create Product'}</h1>
          <Button variant="link" size="sm" onClick={() => navigate('/products')}>Back to list</Button>
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <>
            {/* ---- Workflow Guide ---- */}
            {isEdit && (
              <div className="rounded-md border border-blue-200 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-800 p-4 space-y-2">
                <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">How to create a product with variants</p>
                <ol className="text-xs text-blue-700 dark:text-blue-400 space-y-1 list-decimal list-inside">
                  <li><strong>Basic info</strong> — Fill in name, brand, description and save above</li>
                  <li><strong>Options</strong> — Add product options like Size, Color with their values (S/M/L, Red/Blue)</li>
                  <li><strong>Variants</strong> — Create sellable variants by selecting option combinations, set SKU and price</li>
                  <li><strong>Media</strong> — Add images or videos for the product or specific variants</li>
                </ol>
              </div>
            )}

            {/* ---- Basic Fields ---- */}
            <div className="space-y-4 rounded-lg border p-6">
              <h2 className="text-lg font-semibold">Basic Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Slug (auto if empty)</Label>
                  <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Brand</Label>
                  <Select value={form.brandId} onValueChange={(v) => setForm({ ...form, brandId: v })}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="No brand" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none__">No brand</SelectItem>
                      {brands.map((b) => <SelectItem key={b._id} value={b._id}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as 'draft' | 'published' | 'archived' })}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Categories</Label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Badge
                      key={c._id}
                      variant={form.categoryIds.includes(c._id) ? 'default' : 'outline'}
                      className="cursor-pointer select-none"
                      onClick={() => toggleCategory(c._id)}
                    >
                      {c.name}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Short Description</Label>
                <Textarea value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} rows={2} />
              </div>
              <div className="space-y-2">
                <Label>Full Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={5} />
              </div>
              <div className="flex gap-2 pt-2">
                <Button onClick={handleSubmit} disabled={saving}>
                  {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
                </Button>
                {!isEdit && <Button variant="outline" onClick={() => navigate('/products')}>Cancel</Button>}
              </div>
            </div>

            {/* ---- Options Section ---- */}
            {isEdit && (
              <div className="rounded-lg border p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <SectionToggle label="Options" count={options.length} open={showOptions} onToggle={() => setShowOptions(!showOptions)} />
                  <PermissionGate permission="products:update">
                    <Button size="sm" onClick={() => setShowCreateOption(true)}>
                      <Plus /> Add Option
                    </Button>
                  </PermissionGate>
                </div>
                {showOptions && (
                  loadingOptions ? <p className="text-sm text-muted-foreground">Loading...</p> : options.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No options yet. Add options like Size, Color, etc.</p>
                  ) : (
                    <div className="space-y-3">
                      {options.map((opt) => (
                        <div key={opt._id} className="rounded-md border p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-base">{opt.name}</span>
                              <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">{opt.type}</Badge>
                              <span className="text-xs text-muted-foreground">{opt.values.length} value{opt.values.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex gap-1">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon-xs" onClick={() => { setEditOptionTarget(opt); setEditOptionForm({ name: opt.name, type: opt.type, values: opt.values.map((v) => ({ label: v.label, value: v.value, colorCode: v.colorCode })) }) }}>
                                    <Pencil className="size-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Edit option</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon-xs" onClick={() => setDeleteOptionTarget(opt)}>
                                    <Trash2 className="size-3.5" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Delete option</TooltipContent>
                              </Tooltip>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {opt.values.map((val) => (
                              <span key={val._id} className="inline-flex items-center gap-1 text-xs bg-muted/80 border px-2.5 py-1 rounded-md">
                                {val.colorCode ? <span className="inline-block w-3.5 h-3.5 rounded-full ring-1 ring-inset ring-black/10" style={{ backgroundColor: val.colorCode }} /> : null}
                                {val.label}
                                <button onClick={() => handleRemoveOptionValue(opt._id, val._id!)} className="text-muted-foreground hover:text-destructive ml-0.5 leading-none">&times;</button>
                              </span>
                            ))}
                            {addingValueForOption === opt._id ? (
                              <div className="flex items-center gap-1">
                                <Input
                                  value={newValueLabel}
                                  onChange={(e) => setNewValueLabel(e.target.value)}
                                  onKeyDown={(e) => { if (e.key === 'Enter') handleAddOptionValue(opt._id); if (e.key === 'Escape') { setAddingValueForOption(null); setNewValueLabel('') } }}
                                  className="w-28 h-7 text-xs"
                                  placeholder="Value label"
                                />
                                <Button size="xs" onClick={() => handleAddOptionValue(opt._id)}>Add</Button>
                                <Button size="xs" variant="ghost" onClick={() => { setAddingValueForOption(null); setNewValueLabel('') }}>Cancel</Button>
                              </div>
                            ) : (
                              <Button size="xs" variant="outline" onClick={() => { setAddingValueForOption(opt._id); setNewValueLabel('') }}>
                                <PlusCircle /> Add
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            )}

            {/* ---- Variants Section ---- */}
            {isEdit && (
              <div className="rounded-lg border p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <SectionToggle label="Variants" count={variants.length} open={showVariants} onToggle={() => setShowVariants(!showVariants)} />
                  <PermissionGate permission="products:update">
                    <Button size="sm" onClick={() => setShowCreateVariant(true)} disabled={options.length === 0} title={options.length === 0 ? 'Add options first' : ''}>
                      <Plus /> Add Variant
                    </Button>
                  </PermissionGate>
                </div>
                {showVariants && (
                  loadingVariants ? <p className="text-sm text-muted-foreground">Loading...</p> : variants.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No variants yet. {options.length === 0 ? 'Add options first, then create variants.' : ''}</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>SKU</TableHead>
                          <TableHead>Options</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                          <TableHead className="text-right">Compare</TableHead>
                          <TableHead>Default</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {variants.map((v) => (
                          <TableRow key={v._id}>
                            <TableCell className="font-mono text-xs">{v.sku}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {v.optionValueIds.map((id) => getOptionValueLabel(id)).join(', ') || '—'}
                            </TableCell>
                            <TableCell className="text-right">${v.price}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{v.comparePrice ? `$${v.comparePrice}` : '—'}</TableCell>
                            <TableCell>{v.isDefault ? <Badge variant="secondary">Default</Badge> : '—'}</TableCell>
                            <TableCell>
                              <Badge variant={v.status === 'active' ? 'default' : 'secondary'}>{v.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon-xs" onClick={() => { setEditVariantTarget(v); setEditVariantForm({ sku: v.sku, price: String(v.price), comparePrice: v.comparePrice ? String(v.comparePrice) : '', costPrice: v.costPrice ? String(v.costPrice) : '', weight: v.weight ? String(v.weight) : '', isDefault: v.isDefault, status: v.status, optionValueIds: [...v.optionValueIds] }) }}>
                                      <Pencil className="size-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Edit variant</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon-xs" onClick={() => setDeleteVariantTarget(v)}>
                                      <Trash2 className="size-3.5" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Delete variant</TooltipContent>
                                </Tooltip>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )
                )}
              </div>
            )}

            {/* ---- Media Section ---- */}
            {isEdit && (
              <div className="rounded-lg border p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <SectionToggle label="Media" count={media.length} open={showMedia} onToggle={() => setShowMedia(!showMedia)} />
                  <PermissionGate permission="products:update">
                    <Button size="sm" onClick={() => setShowCreateMedia(true)}>
                      <Plus /> Add Media
                    </Button>
                  </PermissionGate>
                </div>
                {showMedia && (
                  loadingMedia ? <p className="text-sm text-muted-foreground">Loading...</p> : media.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No media yet.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {media.map((m) => (
                        <div key={m._id} className="rounded-md border p-3 space-y-1">
                          <div className="text-xs font-mono truncate">{m.url}</div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="secondary" className="text-[10px]">{m.type}</Badge>
                            {m.isPrimary ? <span className="text-primary font-medium">Primary</span> : null}
                            {m.variantId && <span className="truncate">Variant: {m.variantId.slice(-6)}</span>}
                          </div>
                          <div className="flex gap-1 mt-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon-xs" onClick={() => { setEditMediaTarget(m); setEditMediaForm({ alt: m.alt || '', sortOrder: String(m.sortOrder), isPrimary: m.isPrimary }) }}>
                                  <Pencil className="size-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Edit media</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon-xs" onClick={() => setDeleteMediaTarget(m)}>
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Remove media</TooltipContent>
                            </Tooltip>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            )}
          </>
        )}

        {/* ---- Create Option Dialog ---- */}
        <Dialog open={showCreateOption} onOpenChange={(o) => { if (!o) { setShowCreateOption(false); setCreateOptionForm({ name: '', type: 'text', values: [] }) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Option</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Name *</Label>
                <Input value={createOptionForm.name} onChange={(e) => setCreateOptionForm({ ...createOptionForm, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={createOptionForm.type} onValueChange={(v) => setCreateOptionForm({ ...createOptionForm, type: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="color">Color</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>Values *</Label>
                  <Button variant="link" size="xs" onClick={addOptionValueRow}>
                    <PlusCircle /> Add Value
                  </Button>
                </div>
                {createOptionForm.values.map((val, i) => (
                  <div key={i} className="flex items-start gap-2 border rounded-md p-2">
                    <div className="flex-1 space-y-1">
                      <Input placeholder="Label" value={val.label} onChange={(e) => updateOptionValue(i, 'label', e.target.value)} className="text-xs" />
                      <Input placeholder="Value (auto if empty)" value={val.value} onChange={(e) => updateOptionValue(i, 'value', e.target.value)} className="text-xs" />
                      {createOptionForm.type === 'color' && (
                        <Input placeholder="Hex color (e.g. #FF0000)" value={val.colorCode || ''} onChange={(e) => updateOptionValue(i, 'colorCode', e.target.value)} className="text-xs" />
                      )}
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon-xs" onClick={() => removeOptionValue(i)}>
                          <X className="size-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Remove value</TooltipContent>
                    </Tooltip>
                  </div>
                ))}
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleCreateOption} disabled={creatingOption}>
                {creatingOption ? 'Creating...' : 'Create Option'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Edit Option Dialog ---- */}
        <Dialog open={Boolean(editOptionTarget)} onOpenChange={(o) => { if (!o) setEditOptionTarget(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Option</DialogTitle>
            </DialogHeader>
            <div className="max-h-[65vh] overflow-y-auto space-y-3">
              <div className="space-y-1.5">
                <Label>Name</Label>
                <Input value={editOptionForm.name} onChange={(e) => setEditOptionForm({ ...editOptionForm, name: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select value={editOptionForm.type} onValueChange={(v) => setEditOptionForm({ ...editOptionForm, type: v })}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="color">Color</SelectItem>
                    <SelectItem value="image">Image</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label>Values</Label>
                  <Button variant="link" size="xs" onClick={() => setEditOptionForm((prev: any) => ({ ...prev, values: [...prev.values, { label: '', value: '' }] }))}>
                    <PlusCircle /> Add Value
                  </Button>
                </div>
                {editOptionForm.values.map((val, i) => (
                  <div key={i} className="flex items-start gap-2 border rounded-md p-2">
                    <div className="flex-1 space-y-1">
                      <Input placeholder="Label" value={val.label} onChange={(e) => {
                        const values = [...editOptionForm.values]
                        values[i] = { ...values[i], label: e.target.value }
                        if (!values[i].value) values[i].value = e.target.value.toLowerCase().replace(/\s+/g, '-')
                        setEditOptionForm((prev: any) => ({ ...prev, values }))
                      }} className="text-xs" />
                      <Input placeholder="Value" value={val.value} onChange={(e) => {
                        const values = [...editOptionForm.values]
                        values[i] = { ...values[i], value: e.target.value }
                        setEditOptionForm((prev: any) => ({ ...prev, values }))
                      }} className="text-xs" />
                      {editOptionForm.type === 'color' && (
                        <Input placeholder="Hex color (e.g. #FF0000)" value={val.colorCode || ''} onChange={(e) => {
                          const values = [...editOptionForm.values]
                          values[i] = { ...values[i], colorCode: e.target.value }
                          setEditOptionForm((prev: any) => ({ ...prev, values }))
                        }} className="text-xs" />
                      )}
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon-xs" onClick={() => setEditOptionForm((prev: any) => ({ ...prev, values: prev.values.filter((_: any, idx: number) => idx !== i) }))}>
                          <X className="size-3.5" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Remove value</TooltipContent>
                    </Tooltip>
                  </div>
                ))}
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleEditOption} disabled={savingOption}>
                {savingOption ? 'Saving...' : 'Save'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Delete Option Dialog ---- */}
        <Dialog open={Boolean(deleteOptionTarget)} onOpenChange={(o) => { if (!o) setDeleteOptionTarget(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Option</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">Are you sure you want to delete <strong>{deleteOptionTarget?.name}</strong>? All its values will also be removed.</p>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleDeleteOption} disabled={deletingOption}>
                {deletingOption ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Create Variant Dialog ---- */}
        <Dialog open={showCreateVariant} onOpenChange={(o) => { if (!o) { setShowCreateVariant(false); setCreateVariantForm({ sku: '', price: '', comparePrice: '', costPrice: '', weight: '', stock: '', isDefault: false, status: 'active', optionValueIds: [] }) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Variant</DialogTitle>
            </DialogHeader>
            <div className="max-h-[60vh] overflow-y-auto space-y-3">
              {options.length > 0 && (
                <div className="space-y-2">
                  <Label>Option Values</Label>
                  {options.map((opt) => (
                    <div key={opt._id}>
                      <p className="text-xs font-medium text-muted-foreground mb-1">{opt.name}</p>
                      <div className="flex flex-wrap gap-2">
                        {opt.values.map((val) => (
                          <label key={val._id} className="flex items-center gap-1 text-xs border rounded px-2 py-1 cursor-pointer hover:bg-muted">
                            <input
                              type="checkbox"
                              className="accent-primary"
                              checked={createVariantForm.optionValueIds.includes(val._id!)}
                              onChange={() => toggleVariantOptionValue(val._id!)}
                            />
                            {val.colorCode ? <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: val.colorCode }} /> : null}
                            {val.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>SKU *</Label>
                  <Input value={createVariantForm.sku} onChange={(e) => setCreateVariantForm({ ...createVariantForm, sku: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Price *</Label>
                  <Input type="number" min="0" step="0.01" value={createVariantForm.price} onChange={(e) => setCreateVariantForm({ ...createVariantForm, price: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Compare Price</Label>
                  <Input type="number" min="0" step="0.01" value={createVariantForm.comparePrice} onChange={(e) => setCreateVariantForm({ ...createVariantForm, comparePrice: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Cost Price</Label>
                  <Input type="number" min="0" step="0.01" value={createVariantForm.costPrice} onChange={(e) => setCreateVariantForm({ ...createVariantForm, costPrice: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Weight</Label>
                  <Input type="number" min="0" step="0.1" value={createVariantForm.weight} onChange={(e) => setCreateVariantForm({ ...createVariantForm, weight: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Stock Quantity *</Label>
                  <Input type="number" min="0" step="1" value={createVariantForm.stock} onChange={(e) => setCreateVariantForm({ ...createVariantForm, stock: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={createVariantForm.status} onValueChange={(v) => setCreateVariantForm({ ...createVariantForm, status: v })}>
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
              <div className="flex items-center gap-2">
                <Checkbox
                  id="create-isDefault"
                  checked={createVariantForm.isDefault}
                  onCheckedChange={(checked) => setCreateVariantForm({ ...createVariantForm, isDefault: checked === true })}
                />
                <Label htmlFor="create-isDefault">Set as default variant</Label>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleCreateVariant} disabled={creatingVariant}>
                {creatingVariant ? 'Creating...' : 'Create Variant'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Edit Variant Dialog ---- */}
        <Dialog open={Boolean(editVariantTarget)} onOpenChange={(o) => { if (!o) setEditVariantTarget(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Variant</DialogTitle>
            </DialogHeader>
            <div className="max-h-[65vh] overflow-y-auto space-y-3">
              {options.length > 0 && (
                <div className="space-y-2">
                  <Label>Option Values</Label>
                  {options.map((opt) => (
                    <div key={opt._id}>
                      <p className="text-xs font-medium text-muted-foreground mb-1">{opt.name}</p>
                      <div className="flex flex-wrap gap-2">
                        {opt.values.map((val) => (
                          <label key={val._id} className="flex items-center gap-1 text-xs border rounded px-2 py-1 cursor-pointer hover:bg-muted">
                            <input
                              type="checkbox"
                              className="accent-primary"
                              checked={editVariantForm.optionValueIds.includes(val._id!)}
                              onChange={() => setEditVariantForm((prev) => ({
                                ...prev,
                                optionValueIds: prev.optionValueIds.includes(val._id!)
                                  ? prev.optionValueIds.filter((id) => id !== val._id!)
                                  : [...prev.optionValueIds, val._id!],
                              }))}
                            />
                            {val.colorCode ? <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: val.colorCode }} /> : null}
                            {val.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>SKU</Label>
                  <Input value={editVariantForm.sku} onChange={(e) => setEditVariantForm({ ...editVariantForm, sku: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Price</Label>
                  <Input type="number" min="0" step="0.01" value={editVariantForm.price} onChange={(e) => setEditVariantForm({ ...editVariantForm, price: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Compare Price</Label>
                  <Input type="number" min="0" step="0.01" value={editVariantForm.comparePrice} onChange={(e) => setEditVariantForm({ ...editVariantForm, comparePrice: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Cost Price</Label>
                  <Input type="number" min="0" step="0.01" value={editVariantForm.costPrice} onChange={(e) => setEditVariantForm({ ...editVariantForm, costPrice: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Weight</Label>
                  <Input type="number" min="0" step="0.1" value={editVariantForm.weight} onChange={(e) => setEditVariantForm({ ...editVariantForm, weight: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Stock Quantity</Label>
                  <Input type="number" min="0" step="1" value={editVariantForm.stock} onChange={(e) => setEditVariantForm({ ...editVariantForm, stock: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={editVariantForm.status} onValueChange={(v) => setEditVariantForm({ ...editVariantForm, status: v })}>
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
              <div className="flex items-center gap-2">
                <Checkbox
                  id="edit-isDefault"
                  checked={editVariantForm.isDefault}
                  onCheckedChange={(checked) => setEditVariantForm({ ...editVariantForm, isDefault: checked === true })}
                />
                <Label htmlFor="edit-isDefault">Set as default variant</Label>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleEditVariant} disabled={savingVariant}>
                {savingVariant ? 'Saving...' : 'Save'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Delete Variant Dialog ---- */}
        <Dialog open={Boolean(deleteVariantTarget)} onOpenChange={(o) => { if (!o) setDeleteVariantTarget(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Variant</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">Are you sure you want to delete variant <strong>{deleteVariantTarget?.sku}</strong>?</p>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleDeleteVariant} disabled={deletingVariant}>
                {deletingVariant ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Create Media Dialog ---- */}
        <Dialog open={showCreateMedia} onOpenChange={(o) => { if (!o) { setShowCreateMedia(false); setCreateMediaForm({ url: '', type: 'image', alt: '', sortOrder: '0', isPrimary: false, variantId: '' }) } }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Media</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>URL *</Label>
                <Input value={createMediaForm.url} onChange={(e) => setCreateMediaForm({ ...createMediaForm, url: e.target.value })} placeholder="https://example.com/image.jpg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={createMediaForm.type} onValueChange={(v) => setCreateMediaForm({ ...createMediaForm, type: v })}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                      <SelectItem value="360">360 View</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Sort Order</Label>
                  <Input type="number" min="0" value={createMediaForm.sortOrder} onChange={(e) => setCreateMediaForm({ ...createMediaForm, sortOrder: e.target.value })} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Alt Text</Label>
                <Input value={createMediaForm.alt} onChange={(e) => setCreateMediaForm({ ...createMediaForm, alt: e.target.value })} />
              </div>
              {variants.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Variant (optional)</Label>
                  <Select value={createMediaForm.variantId} onValueChange={(v) => setCreateMediaForm({ ...createMediaForm, variantId: v })}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="All variants" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__all__">All variants</SelectItem>
                      {variants.map((v) => <SelectItem key={v._id} value={v._id}>{v.sku}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="create-isPrimary"
                  checked={createMediaForm.isPrimary}
                  onCheckedChange={(checked) => setCreateMediaForm({ ...createMediaForm, isPrimary: checked === true })}
                />
                <Label htmlFor="create-isPrimary">Set as primary media</Label>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleCreateMedia} disabled={creatingMedia}>
                {creatingMedia ? 'Adding...' : 'Add Media'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Edit Media Dialog ---- */}
        <Dialog open={Boolean(editMediaTarget)} onOpenChange={(o) => { if (!o) setEditMediaTarget(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Media</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label>Alt Text</Label>
                <Input value={editMediaForm.alt} onChange={(e) => setEditMediaForm({ ...editMediaForm, alt: e.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label>Sort Order</Label>
                <Input type="number" min="0" value={editMediaForm.sortOrder} onChange={(e) => setEditMediaForm({ ...editMediaForm, sortOrder: e.target.value })} />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="edit-isPrimary"
                  checked={editMediaForm.isPrimary}
                  onCheckedChange={(checked) => setEditMediaForm({ ...editMediaForm, isPrimary: checked === true })}
                />
                <Label htmlFor="edit-isPrimary">Set as primary media</Label>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button onClick={handleEditMedia} disabled={savingMedia}>
                {savingMedia ? 'Saving...' : 'Save'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* ---- Delete Media Dialog ---- */}
        <Dialog open={Boolean(deleteMediaTarget)} onOpenChange={(o) => { if (!o) setDeleteMediaTarget(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove Media</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">Are you sure you want to remove this media item?</p>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <Button variant="destructive" onClick={handleDeleteMedia} disabled={deletingMedia}>
                {deletingMedia ? 'Removing...' : 'Remove'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGate>
  )
}
