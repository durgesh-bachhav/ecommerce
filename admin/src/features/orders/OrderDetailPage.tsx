import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import OrdersService from './orders.service'
import { toast } from 'sonner'
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, RotateCcw, AlertCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose,
} from '@/components/ui/dialog'
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card'
import PermissionGate from '@/components/PermissionGate'
import type { Order } from './orders.types'

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-indigo-100 text-indigo-800',
  packed: 'bg-purple-100 text-purple-800',
  shipped: 'bg-cyan-100 text-cyan-800',
  delivered: 'bg-green-100 text-green-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800',
  returned: 'bg-orange-100 text-orange-800',
  refunded: 'bg-gray-100 text-gray-800',
  payment_failed: 'bg-rose-100 text-rose-800',
  on_hold: 'bg-slate-100 text-slate-800',
}

const statusSteps = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed']

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  // Status update
  const [statusOpen, setStatusOpen] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [statusReason, setStatusReason] = useState('')

  // Tracking
  const [trackingOpen, setTrackingOpen] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')

  // Refund
  const [refundOpen, setRefundOpen] = useState(false)
  const [refundAmount, setRefundAmount] = useState('')
  const [refundReason, setRefundReason] = useState('')

  // Notes
  const [notes, setNotes] = useState('')
  const [notesOpen, setNotesOpen] = useState(false)

  // Cancel
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    if (!id) return
    setLoading(true)
    try {
      const result = await OrdersService.getById(id)
      if (result.status === 'success' && result.data) {
        setOrder(result.data)
        setNotes(result.data.notes || '')
      } else {
        toast.error('Order not found')
        navigate('/orders')
      }
    } catch {
      toast.error('Failed to load order')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const handleStatusUpdate = async () => {
    if (!newStatus) return
    setSubmitting(true)
    try {
      const result = await OrdersService.updateStatus(id!, newStatus, statusReason)
      if (result.status === 'success') {
        toast.success(`Order ${newStatus}`)
        setStatusOpen(false)
        setNewStatus('')
        setStatusReason('')
        load()
      } else {
        toast.error(result.message)
      }
    } catch {
      toast.error('Failed to update status')
    } finally {
      setSubmitting(false)
    }
  }

  const handleTracking = async () => {
    if (!trackingNumber) return
    setSubmitting(true)
    try {
      await OrdersService.updateTracking(id!, trackingNumber)
      toast.success('Tracking updated')
      setTrackingOpen(false)
      load()
    } catch {
      toast.error('Failed to update tracking')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRefund = async () => {
    const amount = Number(refundAmount)
    if (!amount || !refundReason) return
    setSubmitting(true)
    try {
      await OrdersService.processRefund(id!, amount, refundReason)
      toast.success('Refund processed')
      setRefundOpen(false)
      setRefundAmount('')
      setRefundReason('')
      load()
    } catch {
      toast.error('Failed to process refund')
    } finally {
      setSubmitting(false)
    }
  }

  const handleCancel = async () => {
    if (!cancelReason) return
    setSubmitting(true)
    try {
      await OrdersService.adminCancel(id!, cancelReason)
      toast.success('Order cancelled')
      setCancelOpen(false)
      load()
    } catch {
      toast.error('Failed to cancel order')
    } finally {
      setSubmitting(false)
    }
  }

  const handleNotes = async () => {
    setSubmitting(true)
    try {
      await OrdersService.updateNotes(id!, notes)
      toast.success('Notes updated')
      setNotesOpen(false)
    } catch {
      toast.error('Failed to update notes')
    } finally {
      setSubmitting(false)
    }
  }

  const currentStepIndex = order ? statusSteps.indexOf(order.status) : -1

  if (loading) return <div className="text-center py-8 text-muted-foreground">Loading order...</div>
  if (!order) return <div className="text-center py-8 text-muted-foreground">Order not found</div>

  return (
    <PermissionGate permission="orders:read" fallback={<p className="text-sm text-muted-foreground">You don't have permission.</p>}>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/orders')}>
            <ArrowLeft className="size-4" />
          </Button>
          <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
          <Badge className={statusColors[order.status] || ''}>{order.status}</Badge>
          <Badge className={order.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
            {order.paymentStatus}
          </Badge>
        </div>

        {/* Status Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Order Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 flex-wrap">
              {statusSteps.map((step, i) => {
                const isCompleted = i <= currentStepIndex
                const isCurrent = i === currentStepIndex
                return (
                  <div key={step} className="flex items-center">
                    <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium ${
                      isCurrent ? 'ring-2 ring-primary' : ''
                    } ${isCompleted ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {step === 'confirmed' && <CheckCircle className="size-3" />}
                      {step === 'processing' && <Package className="size-3" />}
                      {step === 'shipped' && <Truck className="size-3" />}
                      {step === 'delivered' && <CheckCircle className="size-3" />}
                      <span className="capitalize">{step}</span>
                    </div>
                    {i < statusSteps.length - 1 && (
                      <div className={`h-px w-4 ${i < currentStepIndex ? 'bg-primary' : 'bg-muted'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Customer Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Customer</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p className="font-medium">{order.shippingAddress?.fullName}</p>
              <p className="text-muted-foreground">{order.email}</p>
              <p className="text-muted-foreground">{order.shippingAddress?.phone}</p>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p>{order.shippingAddress?.addressLine1}</p>
              {order.shippingAddress?.addressLine2 && <p>{order.shippingAddress.addressLine2}</p>}
              <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
              <p className="text-muted-foreground">{order.shippingAddress?.country}</p>
            </CardContent>
          </Card>

          {/* Payment Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Payment</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{order.subtotal?.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>₹{order.shippingCost?.toLocaleString()}</span></div>
              {order.discount > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-green-600">-₹{order.discount?.toLocaleString()}</span></div>}
              <div className="flex justify-between font-medium border-t pt-1"><span>Total</span><span>₹{order.total?.toLocaleString()}</span></div>
              {order.paidAmount && <div className="flex justify-between text-green-600"><span>Paid</span><span>₹{order.paidAmount?.toLocaleString()}</span></div>}
              {order.refundAmount && <div className="flex justify-between text-red-600"><span>Refunded</span><span>₹{order.refundAmount?.toLocaleString()}</span></div>}
              {order.razorpayPaymentId && <p className="text-xs text-muted-foreground mt-1 truncate">ID: {order.razorpayPaymentId}</p>}
            </CardContent>
          </Card>
        </div>

        {/* Items Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Items ({order.items?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Variant</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items?.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell className="text-muted-foreground">{item.variantLabel || '—'}</TableCell>
                    <TableCell className="text-right">₹{item.price}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right font-medium">₹{item.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <PermissionGate permission="orders:update">
            <Button onClick={() => setStatusOpen(true)}>Update Status</Button>
            {order.trackingNumber ? (
              <Button variant="outline" onClick={() => { setTrackingNumber(order.trackingNumber!); setTrackingOpen(true) }}>
                Update Tracking
              </Button>
            ) : (
              <Button variant="outline" onClick={() => setTrackingOpen(true)}>
                Add Tracking
              </Button>
            )}
            {order.paymentStatus === 'paid' && (
              <Button variant="outline" onClick={() => setRefundOpen(true)}>Refund</Button>
            )}
            {!['cancelled', 'refunded', 'completed'].includes(order.status) && (
              <Button variant="destructive" onClick={() => setCancelOpen(true)}>Cancel Order</Button>
            )}
          </PermissionGate>
          <Button variant="ghost" onClick={() => { setNotes(order.notes || ''); setNotesOpen(true) }}>Edit Notes</Button>
        </div>

        {/* Notes Display */}
        {order.notes && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">Internal Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{order.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Status Dialog */}
        <Dialog open={statusOpen} onOpenChange={setStatusOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Update Status</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>New Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="packed">Packed</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="returned">Returned</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Reason (optional)</Label>
                <Textarea value={statusReason} onChange={(e) => setStatusReason(e.target.value)} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button onClick={handleStatusUpdate} disabled={!newStatus || submitting}>{submitting ? 'Updating...' : 'Update'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Tracking Dialog */}
        <Dialog open={trackingOpen} onOpenChange={setTrackingOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{order.trackingNumber ? 'Update' : 'Add'} Tracking</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Tracking Number</Label>
                <Input value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="Enter tracking number" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button onClick={handleTracking} disabled={!trackingNumber || submitting}>{submitting ? 'Saving...' : 'Save'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Refund Dialog */}
        <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Process Refund</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Amount (max: ₹{order.total?.toLocaleString()})</Label>
                <Input type="number" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Reason</Label>
                <Textarea value={refundReason} onChange={(e) => setRefundReason(e.target.value)} rows={3} placeholder="Reason for refund" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button variant="destructive" onClick={handleRefund} disabled={!refundAmount || !refundReason || submitting}>{submitting ? 'Processing...' : 'Refund'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Cancel Dialog */}
        <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel Order</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>Reason *</Label>
                <Textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} rows={3} placeholder="Reason for cancellation" />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button variant="destructive" onClick={handleCancel} disabled={!cancelReason || submitting}>{submitting ? 'Cancelling...' : 'Cancel Order'}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Notes Dialog */}
        <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Internal Notes</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} placeholder="Add internal notes..." />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <Button onClick={handleNotes} disabled={submitting}>{submitting ? 'Saving...' : 'Save'} </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </PermissionGate>
  )
}
