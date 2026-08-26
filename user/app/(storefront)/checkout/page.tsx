'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/lib/auth-client'
import OrderService from '@/services/order.service'
import PaymentService from '@/services/payment.service'
import AddressService from '@/services/address.service'
import CartService from '@/services/cart.service'
import { useCartStore } from '@/store/cart.store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import type { Address } from '@/services/address.service'
import type { CartItem } from '@/types/cart.types'

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function CheckoutPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const isLoggedIn = !!session

  const guestItems = useCartStore((s) => s.items)
  const guestSubtotal = useCartStore((s) => s.subtotal())
  const guestClear = useCartStore((s) => s.clearCart)

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [cartId, setCartId] = useState('')
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [subtotal, setSubtotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const [step, setStep] = useState<'form' | 'processing' | 'paying' | 'success'>('form')
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null)
  const [createdOrderNumber, setCreatedOrderNumber] = useState<string | null>(null)

  const [showNewAddress, setShowNewAddress] = useState(false)
  const [newAddress, setNewAddress] = useState({
    fullName: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', country: 'India', phone: '',
  })

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login?callbackUrl=/checkout')
      return
    }
    const load = async () => {
      try {
        const [addrResult, cartResult] = await Promise.all([
          AddressService.list(),
          CartService.get(),
        ])
        if (addrResult.status === 'success' && addrResult.data) {
          setAddresses(addrResult.data)
          const defaultAddr = addrResult.data.find((a) => a.isDefault) || addrResult.data[0]
          if (defaultAddr) setSelectedAddressId(defaultAddr._id)
          if (addrResult.data.length === 0) setShowNewAddress(true)
        }
        if (cartResult.status === 'success' && cartResult.data) {
          setCartId(cartResult.data._id || '')
          setCartItems(cartResult.data.items || [])
          setSubtotal(cartResult.data.subtotal || 0)
        }
      } catch {
        toast.error('Failed to load checkout data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [isLoggedIn, router])

  useEffect(() => {
    if (isLoggedIn && guestItems.length > 0) {
      CartService.merge(guestItems).then(() => {
        guestClear()
        window.location.reload()
      })
    }
  }, [isLoggedIn, guestItems, guestClear])

  const loadRazorpayScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      if (window.Razorpay) {
        resolve()
        return
      }
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.async = true
      script.onload = () => resolve()
      script.onerror = () => reject(new Error('Failed to load Razorpay'))
      document.body.appendChild(script)
    })
  }, [])

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    setStep('processing')

    try {
      let addressId: string | undefined = selectedAddressId || undefined
      let shippingAddress: any = undefined

      if (showNewAddress) {
        if (!newAddress.fullName || !newAddress.addressLine1 || !newAddress.city || !newAddress.state || !newAddress.pincode || !newAddress.phone) {
          toast.error('Please fill in all required shipping address fields')
          setStep('form')
          return
        }
        shippingAddress = newAddress
        addressId = undefined
      } else if (!addressId) {
        toast.error('Please select a shipping address or add a new one')
        setStep('form')
        return
      }

      const orderResult = await OrderService.create({
        cartId,
        addressId,
        shippingAddress,
      })

      if (orderResult.status !== 'success' || !orderResult.data) {
        toast.error(orderResult.message || 'Failed to create order')
        setStep('form')
        return
      }

      const order = orderResult.data
      setCreatedOrderId(order._id)
      setCreatedOrderNumber(order.orderNumber)

      await loadRazorpayScript()

      const paymentResult = await PaymentService.createOrder(order._id)
      if (paymentResult.status !== 'success' || !paymentResult.data) {
        toast.error('Failed to initiate payment')
        setStep('form')
        return
      }

      const { razorpayOrderId, amount, currency, keyId } = paymentResult.data

      setStep('paying')

      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'Store',
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrderId,
        prefill: {
          email: session?.user?.email || '',
          contact: shippingAddress?.phone || '',
        },
        handler: async (response: any) => {
          try {
            const verifyResult = await PaymentService.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            if (verifyResult.status === 'success') {
              toast.success('Payment successful!')
              setStep('success')
            } else {
              toast.error('Payment verification failed')
              setStep('form')
            }
          } catch {
            toast.error('Payment verification failed')
            setStep('form')
          }
        },
        modal: {
          ondismiss: () => {
            toast.error('Payment cancelled')
            setStep('form')
          },
        },
      }

      const razorpay = new window.Razorpay(options)
      razorpay.open()
    } catch (error: any) {
      toast.error(error?.message || 'Something went wrong')
      setStep('form')
    }
  }

  const isSubmitting = step === 'processing' || step === 'paying'

  if (loading) return <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">Loading checkout...</div>

  if (step === 'processing') {
    return (
      <div className="container mx-auto px-4 py-8 max-w-lg text-center space-y-4">
        <Loader2 className="size-12 mx-auto animate-spin text-primary" />
        <h2 className="text-xl font-semibold">Processing your order...</h2>
        <p className="text-muted-foreground">Please wait while we prepare your checkout.</p>
      </div>
    )
  }

  if (step === 'success' && createdOrderNumber) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-lg text-center space-y-4">
        <h1 className="text-2xl font-bold text-green-600">Payment Successful!</h1>
        <p className="text-lg">Order #{createdOrderNumber}</p>
        <p className="text-muted-foreground">Thank you for your purchase. Your order has been confirmed and is being processed.</p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => router.push(`/orders/${createdOrderId}`)}>View Order</Button>
          <Button variant="outline" onClick={() => router.push('/products')}>Continue Shopping</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
        <div className="md:col-span-3 space-y-6">
          <div>
            <h2 className="font-semibold mb-3">Shipping Address</h2>
            {addresses.length > 0 && !showNewAddress ? (
              <div className="space-y-2">
                <RadioGroup value={selectedAddressId} onValueChange={setSelectedAddressId}>
                  {addresses.map((addr) => (
                    <div key={addr._id} className="flex items-start gap-3 border rounded-lg p-3">
                      <RadioGroupItem value={addr._id} id={addr._id} />
                      <Label htmlFor={addr._id} className="cursor-pointer">
                        <p className="font-medium">{addr.fullName}</p>
                        <p className="text-sm text-muted-foreground">{addr.addressLine1}, {addr.city}, {addr.state} - {addr.postalCode}</p>
                        <p className="text-sm text-muted-foreground">Phone: {addr.mobile}</p>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                <Button variant="link" size="sm" onClick={() => setShowNewAddress(true)}>+ Add new address</Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Full Name</Label>
                    <Input value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Phone</Label>
                    <Input value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Address Line 1</Label>
                  <Input value={newAddress.addressLine1} onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label>Address Line 2 (optional)</Label>
                  <Input value={newAddress.addressLine2} onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label>City</Label>
                    <Input value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>State</Label>
                    <Input value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Pincode</Label>
                    <Input value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} />
                  </div>
                </div>
                {addresses.length > 0 && (
                  <Button variant="link" size="sm" onClick={() => setShowNewAddress(false)}>Use saved address</Button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="border rounded-lg p-4 space-y-3">
            <h2 className="font-semibold">Order Summary</h2>
            {cartItems.map((item) => (
              <div key={item.variantId} className="flex justify-between text-sm">
                <span className="truncate flex-1">{item.name} × {item.quantity}</span>
                <span className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div className="border-t pt-2 flex justify-between font-bold">
              <span>Total</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <Button className="w-full" onClick={handlePlaceOrder} disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Place Order'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
