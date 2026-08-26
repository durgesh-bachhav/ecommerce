'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import OrderService from '@/services/order.service'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import LoaderScreen from '@/components/shared/LoaderScreen'
import { ArrowLeft, CheckCircle, Package, Truck, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import type { Order } from '@/types/order.types'

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    OrderService.getById(id).then((r) => {
      if (r.status === 'success' && r.data) setOrder(r.data)
      setLoading(false)
    })
  }, [id])

  const handleCancel = async () => {
    if (!cancelReason || !order) return
    setCancelling(true)
    try {
      const result = await OrderService.cancel(order._id, cancelReason)
      if (result.status === 'success') {
        toast.success('Order cancelled')
        setCancelOpen(false)
        setOrder(result.data || null)
      } else {
        toast.error(result.message)
      }
    } catch {
      toast.error('Failed to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) return <LoaderScreen />
  if (!order) return <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">Order not found</div>

  const currentStep = statusSteps.indexOf(order.status)

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Button variant="ghost" size="sm" onClick={() => router.push('/orders')} className="mb-4">
        <ArrowLeft className="size-4 mr-1" /> Back to Orders
      </Button>

      <div className="flex items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
        <Badge>{order.status}</Badge>
      </div>

      {/* Status Timeline */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 flex-wrap">
            {statusSteps.map((step, i) => (
              <div key={step} className="flex items-center">
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  i <= currentStep ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                } ${i === currentStep ? 'ring-2 ring-primary' : ''}`}>
                  {step === 'confirmed' && <CheckCircle className="size-3" />}
                  {step === 'processing' && <Package className="size-3" />}
                  {step === 'shipped' && <Truck className="size-3" />}
                  {step === 'delivered' && <CheckCircle className="size-3" />}
                  <span className="capitalize">{step}</span>
                </div>
                {i < statusSteps.length - 1 && (
                  <div className={`h-px w-6 ${i < currentStep ? 'bg-primary' : 'bg-muted'}`} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Shipping */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Shipping Address</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p className="font-medium">{order.shippingAddress?.fullName}</p>
            <p className="text-muted-foreground">{order.shippingAddress?.addressLine1}</p>
            {order.shippingAddress?.addressLine2 && <p className="text-muted-foreground">{order.shippingAddress.addressLine2}</p>}
            <p className="text-muted-foreground">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
            <p className="text-muted-foreground">Phone: {order.shippingAddress?.phone}</p>
            {order.trackingNumber && <p className="mt-2 text-blue-600">Tracking: {order.trackingNumber}</p>}
          </CardContent>
        </Card>

        {/* Payment */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Payment</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{order.subtotal?.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>₹{order.shippingCost?.toLocaleString()}</span></div>
            <div className="flex justify-between font-medium border-t pt-1"><span>Total</span><span>₹{order.total?.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant="outline">{order.paymentStatus}</Badge></div>
          </CardContent>
        </Card>
      </div>

      {/* Items */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Items</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {order.items?.map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4">
                <div className="size-16 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground shrink-0">
                  {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover rounded" /> : 'No img'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{item.name}</p>
                  <p className="text-xs text-muted-foreground">SKU: {item.sku} {item.variantLabel ? `| ${item.variantLabel}` : ''}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{item.total.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">₹{item.price} × {item.quantity}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cancel */}
      {['pending', 'confirmed'].includes(order.status) && (
        <Button variant="destructive" onClick={() => setCancelOpen(true)}>
          <XCircle className="size-4 mr-1" /> Cancel Order
        </Button>
      )}

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Reason *</Label>
              <Textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} rows={3} placeholder="Why are you cancelling?" />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Back</Button></DialogClose>
            <Button variant="destructive" onClick={handleCancel} disabled={!cancelReason || cancelling}>
              {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
