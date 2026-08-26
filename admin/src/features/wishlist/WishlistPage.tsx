import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'
import PermissionGate from '@/components/PermissionGate'

interface WishlistItem {
  variantId: string
  productId: string
  addedAt: string
}

interface WishlistUser {
  _id: string
  firstName?: string
  lastName?: string
  email: string
}

interface WishlistRecord {
  _id: string
  userId: WishlistUser
  items: WishlistItem[]
  updatedAt: string
}

export default function WishlistPage() {
  const [records, setRecords] = useState<WishlistRecord[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const perPage = 10

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/wishlist', { params: { page, perPage } })
      if (res.data.status === 'success' && res.data.data) {
        setRecords(res.data.data.records || [])
        setTotal(res.data.data.total || 0)
      }
    } catch {
      toast.error('Failed to load wishlists')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page])

  const totalPages = Math.ceil(total / perPage)

  return (
    <PermissionGate permission="wishlist:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Wishlists</h1>
        </div>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Last Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : records.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No wishlists found</TableCell></TableRow>
              ) : records.map((record) => (
                <TableRow key={record._id}>
                  <TableCell className="font-medium">
                    {record.userId?.firstName || record.userId?.lastName
                      ? `${record.userId.firstName || ''} ${record.userId.lastName || ''}`.trim()
                      : '—'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{record.userId?.email || '—'}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{record.items?.length || 0}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(record.updatedAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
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
      </div>
    </PermissionGate>
  )
}
