import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
import { Ban, CheckCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'
import {
  Tooltip, TooltipContent, TooltipTrigger,
} from '@/components/ui/tooltip'
import PermissionGate from '@/components/PermissionGate'

interface Customer {
  id: string
  email: string
  emailVerified: boolean
  status?: string
  createdAt?: string
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadCustomers = async () => {
    setLoading(true)
    try {
      const res = await api.get('/customers', { params: { page, perPage: 10 } })
      setCustomers(res.data.data?.records || [])
      setTotalPages(res.data.data?.totalPages || 1)
    } catch {
      toast.error('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadCustomers() }, [page])

  const toggleStatus = async (id: string, currentStatus: string) => {
    setActionLoading(id)
    try {
      const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked'
      await api.put(`/customers/${id}/status`, { status: newStatus })
      toast.success(`Customer ${newStatus === 'blocked' ? 'blocked' : 'unblocked'}`)
      loadCustomers()
    } catch { toast.error('Failed to update customer status') }
    finally { setActionLoading(null) }
  }

  return (
    <PermissionGate permission="customers:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Customers</h1>

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Verified</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
              ) : customers.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No customers yet</TableCell></TableRow>
              ) : customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.email}</TableCell>
                  <TableCell>
                    <Badge variant={customer.emailVerified ? 'default' : 'secondary'}>
                      {customer.emailVerified ? 'Verified' : 'Pending'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={customer.status === 'blocked' ? 'destructive' : 'default'}>
                      {customer.status || 'active'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => toggleStatus(customer.id, customer.status || 'active')}
                          disabled={actionLoading === customer.id}
                        >
                          {customer.status === 'blocked' ? <CheckCircle className="size-3.5" /> : <Ban className="size-3.5" />}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>{customer.status === 'blocked' ? 'Unblock' : 'Block'}</TooltipContent>
                    </Tooltip>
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
      </div>
    </PermissionGate>
  )
}
