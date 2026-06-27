import { useEffect, useState } from 'react'
import api from '@/lib/api'
import { toast } from 'sonner'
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

  useEffect(() => {
    loadCustomers()
  }, [page])

  const toggleStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked'
      await api.put(`/customers/${id}/status`, { status: newStatus })
      toast.success(`Customer ${newStatus === 'blocked' ? 'blocked' : 'unblocked'}`)
      loadCustomers()
    } catch {
      toast.error('Failed to update customer status')
    }
  }

  return (
    <PermissionGate permission="customers:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission to view customers.</p>}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Customers</h1>

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <div className="rounded-md border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left px-4 py-3 font-medium">Email</th>
                  <th className="text-left px-4 py-3 font-medium">Verified</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b">
                    <td className="px-4 py-3">{customer.email}</td>
                    <td className="px-4 py-3">
                      {customer.emailVerified ? (
                        <span className="text-xs text-green-600">Verified</span>
                      ) : (
                        <span className="text-xs text-amber-600">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${customer.status !== 'blocked' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {customer.status || 'active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => toggleStatus(customer.id, customer.status || 'active')}
                        className="text-xs text-primary hover:underline"
                      >
                        {customer.status === 'blocked' ? 'Unblock' : 'Block'}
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
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="text-sm px-3 py-1 border rounded hover:bg-accent disabled:opacity-50">
              Previous
            </button>
            <span className="text-sm py-1">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="text-sm px-3 py-1 border rounded hover:bg-accent disabled:opacity-50">
              Next
            </button>
          </div>
        )}
      </div>
    </PermissionGate>
  )
}
