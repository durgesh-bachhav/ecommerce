'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import OrderService from '@/services/order.service'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import LoaderScreen from '@/components/shared/LoaderScreen'
import { Package } from 'lucide-react'
import Link from 'next/link'
import type { Order } from '@/types/order.types'

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  shipped: 'bg-cyan-100 text-cyan-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-orange-100 text-orange-800',
  refunded: 'bg-gray-100 text-gray-800',
}

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const perPage = 10
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const result = await OrderService.list({ page, perPage })
        if (result.status === 'success' && result.data) {
          setOrders(result.data.records)
          setTotal(result.data.total)
        }
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [page])

  const totalPages = Math.ceil(total / perPage)

  if (loading) return <LoaderScreen />

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <Package className="size-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">No orders yet</p>
          <Link href="/products">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors"
              onClick={() => router.push(`/orders/${order._id}`)}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">{order.orderNumber}</span>
                <Badge className={statusColors[order.status] || ''}>{order.status}</Badge>
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{order.items?.length || 0} item(s)</span>
                <span>₹{order.total?.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-1">
                <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                <span>Payment: {order.paymentStatus}</span>
              </div>
            </div>
          ))}

          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
