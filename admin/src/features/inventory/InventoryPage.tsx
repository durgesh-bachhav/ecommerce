import { useEffect, useState } from 'react'
import InventoryService from './inventory.service'
import { toast } from 'sonner'
import { Search } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from '@/components/ui/dialog'
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from '@/components/ui/tooltip'
import { Switch } from '@/components/ui/switch'
import PermissionGate from '@/components/PermissionGate'
import type { InventoryRecord } from './inventory.types'

export default function InventoryPage() {
  const [records, setRecords] = useState<InventoryRecord[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [perPage] = useState(10)
  const [search, setSearch] = useState('')
  const [lowStockOnly, setLowStockOnly] = useState(false)

  // Adjust stock dialog
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [adjustTarget, setAdjustTarget] = useState<InventoryRecord | null>(null)
  const [adjustQuantity, setAdjustQuantity] = useState('')
  const [adjustReason, setAdjustReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const params: any = { page, perPage }
      if (lowStockOnly) params.lowStock = true
      if (search) params.search = search
      const result = await InventoryService.list(params)
      if (result.status === 'success' && result.data) {
        setRecords(result.data.records)
        setTotal(result.data.total)
      }
    } catch {
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page, lowStockOnly])

  const handleSearch = () => {
    setPage(1)
    load()
  }

  const openAdjust = (record: InventoryRecord) => {
    setAdjustTarget(record)
    setAdjustQuantity(String(record.quantity))
    setAdjustReason('')
    setAdjustOpen(true)
  }

  const handleAdjust = async () => {
    if (!adjustTarget || !adjustReason) return
    const qty = Number(adjustQuantity)
    if (isNaN(qty) || qty < 0) { toast.error('Invalid quantity'); return }
    setSubmitting(true)
    try {
      await InventoryService.adjustStock(adjustTarget.variantId._id, qty, adjustReason)
      toast.success('Stock adjusted')
      setAdjustOpen(false)
      load()
    } catch {
      toast.error('Failed to adjust stock')
    } finally {
      setSubmitting(false)
    }
  }

  const totalPages = Math.ceil(total / perPage)

  return (
    <PermissionGate permission="inventory:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Inventory</h1>
        </div>

        <div className="flex flex-wrap gap-3 items-end">
          <div className="space-y-1">
            <label className="text-xs font-medium">Search by SKU</label>
            <div className="flex gap-2">
              <Input
                placeholder="Search SKU..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-64"
              />
              <Button variant="outline" size="icon" onClick={handleSearch}>
                <Search className="size-4" />
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2 pb-1">
            <Switch id="low-stock" checked={lowStockOnly} onCheckedChange={setLowStockOnly} />
            <Label htmlFor="low-stock" className="text-sm">Low stock only</Label>
          </div>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Reserved</TableHead>
                <TableHead className="text-right">Threshold</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : records.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No inventory records found</TableCell></TableRow>
              ) : records.map((record) => {
                const isLowStock = record.quantity <= record.lowStockThreshold
                return (
                  <TableRow key={record._id}>
                    <TableCell className="font-mono text-xs">{record.sku}</TableCell>
                    <TableCell>{record.variantId?.productId?.name || '—'}</TableCell>
                    <TableCell className={`text-right font-medium ${isLowStock ? 'text-destructive' : ''}`}>
                      {record.quantity}
                      {isLowStock && <span className="ml-1 text-xs text-destructive">(low)</span>}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{record.reservedQuantity}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{record.lowStockThreshold}</TableCell>
                    <TableCell>
                      {record.isTracked ? (
                        <Badge variant={isLowStock ? 'destructive' : 'default'}>{isLowStock ? 'Low Stock' : 'In Stock'}</Badge>
                      ) : (
                        <Badge variant="secondary">Not Tracked</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant="ghost" size="icon-xs" onClick={() => openAdjust(record)}>
                            <Search className="size-3.5" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Adjust Stock</TooltipContent>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Page {page} of {totalPages} ({total} total)</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}

        {/* Adjust Stock Dialog */}
        <Dialog open={adjustOpen} onOpenChange={setAdjustOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Adjust Stock — {adjustTarget?.sku}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">Product: {adjustTarget?.variantId?.productId?.name}</p>
              <div className="space-y-2">
                <Label>New Quantity</Label>
                <Input type="number" value={adjustQuantity} onChange={(e) => setAdjustQuantity(e.target.value)} min="0" />
              </div>
              <div className="space-y-2">
                <Label>Reason *</Label>
                <Textarea value={adjustReason} onChange={(e) => setAdjustReason(e.target.value)} rows={3} placeholder="Reason for adjustment" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button onClick={handleAdjust} disabled={!adjustReason || submitting}>{submitting ? 'Saving...' : 'Save'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGate>
  )
}
