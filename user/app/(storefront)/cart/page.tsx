'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from '@/lib/auth-client'
import { useCartStore } from '@/store/cart.store'
import CartService from '@/services/cart.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import type { CartItem } from '@/types/cart.types'

export default function CartPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const isLoggedIn = !!session

  const guestItems = useCartStore((s) => s.items)
  const guestSubtotal = useCartStore((s) => s.subtotal())
  const updateQty = useCartStore((s) => s.updateQuantity)
  const removeItem = useCartStore((s) => s.removeItem)

  const [dbItems, setDbItems] = useState<CartItem[]>([])
  const [dbSubtotal, setDbSubtotal] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isLoggedIn) {
      loadDbCart()
    }
  }, [isLoggedIn])

  const loadDbCart = async () => {
    setLoading(true)
    try {
      const result = await CartService.get()
      if (result.status === 'success' && result.data) {
        setDbItems(result.data.items || [])
        setDbSubtotal(result.data.subtotal || 0)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  const handleDbUpdateQty = async (variantId: string, qty: number) => {
    try {
      await CartService.updateQuantity(variantId, qty)
      loadDbCart()
    } catch {
      toast.error('Failed to update quantity')
    }
  }

  const handleDbRemove = async (variantId: string) => {
    try {
      await CartService.removeItem(variantId)
      loadDbCart()
    } catch {
      toast.error('Failed to remove item')
    }
  }

  const items = isLoggedIn ? dbItems : guestItems
  const subtotal = isLoggedIn ? dbSubtotal : guestSubtotal

  const handleCheckout = () => {
    if (!isLoggedIn) {
      router.push('/login?callbackUrl=/cart')
      return
    }
    router.push('/checkout')
  }

  if (loading) return <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">Loading cart...</div>

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <ShoppingBag className="size-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">Your cart is empty</p>
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.variantId} className="flex items-center gap-4 border rounded-lg p-4">
              <div className="size-20 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground shrink-0">
                {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover rounded" /> : 'No img'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{item.name}</h3>
                {item.variantLabel && <p className="text-xs text-muted-foreground">{item.variantLabel}</p>}
                <p className="text-sm text-muted-foreground">SKU: {item.sku}</p>
                <p className="font-semibold mt-1">₹{item.price.toLocaleString()}</p>
              </div>
              <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon-xs" onClick={() => {
                  if (isLoggedIn) handleDbUpdateQty(item.variantId, Math.max(1, item.quantity - 1))
                  else updateQty(item.variantId, Math.max(1, item.quantity - 1))
                }}>
                  <Minus className="size-3" />
                </Button>
                <span className="w-10 text-center text-sm">{item.quantity}</span>
                <Button variant="ghost" size="icon-xs" onClick={() => {
                  if (isLoggedIn) handleDbUpdateQty(item.variantId, Math.min(10, item.quantity + 1))
                  else updateQty(item.variantId, Math.min(10, item.quantity + 1))
                }}>
                  <Plus className="size-3" />
                </Button>
              </div>
              <div className="text-right">
                <p className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</p>
                <Button variant="ghost" size="icon-xs" className="text-destructive mt-1" onClick={() => {
                  if (isLoggedIn) handleDbRemove(item.variantId)
                  else removeItem(item.variantId)
                }}>
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}

          <div className="border-t pt-4 space-y-2">
            <div className="flex gap-2">
              <Input placeholder="Coupon code (coming soon)" disabled className="flex-1" />
              <Button variant="outline" disabled>Apply</Button>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString()}</span>
            </div>
            <p className="text-xs text-muted-foreground">Shipping calculated at checkout</p>
            <Button className="w-full" size="lg" onClick={handleCheckout}>
              Proceed to Checkout
            </Button>
            <Link href="/products" className="block text-center text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="size-3 inline mr-1" /> Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
