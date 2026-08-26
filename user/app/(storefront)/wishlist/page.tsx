'use client'

import { useEffect, useState } from 'react'
import { useSession } from '@/lib/auth-client'
import WishlistService from '@/services/wishlist.service'
import ProductService from '@/services/product.service'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Heart, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'
import type { Product } from '@/types/product.types'

interface WishlistItem {
  variantId: string
  productId: string
  addedAt: string
}

export default function WishlistPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<WishlistItem[]>([])
  const [products, setProducts] = useState<Map<string, Product>>(new Map())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) {
      router.push('/login?callbackUrl=/wishlist')
      return
    }

    const load = async () => {
      try {
        const result = await WishlistService.get()
        if (result.status === 'success' && result.data) {
          setItems(result.data.items || [])
          const productMap = new Map<string, Product>()
          await Promise.all(
            (result.data.items || []).map(async (item: WishlistItem) => {
              try {
                const pr = await ProductService.getBySlug(item.productId)
                if (pr.status === 'success' && pr.data) {
                  productMap.set(item.productId, pr.data as unknown as Product)
                }
              } catch { /* skip */ }
            })
          )
          setProducts(productMap)
        }
      } catch {
        toast.error('Failed to load wishlist')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [session, router])

  const handleRemove = async (variantId: string) => {
    try {
      await WishlistService.removeItem(variantId)
      setItems((prev) => prev.filter((i) => i.variantId !== variantId))
      toast.success('Removed from wishlist')
    } catch {
      toast.error('Failed to remove')
    }
  }

  if (loading) return <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">Loading wishlist...</div>

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">My Wishlist</h1>

      {items.length === 0 ? (
        <div className="text-center py-12 space-y-4">
          <Heart className="size-12 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">Your wishlist is empty</p>
          <Link href="/products">
            <Button>Browse Products</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const product = products.get(item.productId)
            return (
              <div key={item.variantId} className="flex items-center gap-4 border rounded-lg p-4">
                <Link href={`/products/${product?.slug || ''}`} className="size-20 bg-muted rounded flex items-center justify-center shrink-0 overflow-hidden">
                  {product?.thumbnail ? (
                    <img src={product.thumbnail} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-muted-foreground">No img</span>
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${product?.slug || ''}`} className="font-medium hover:text-primary truncate block">
                    {product?.name || 'Unknown Product'}
                  </Link>
                  <p className="text-sm font-semibold mt-1">
                    ₹{product?.defaultPrice?.toLocaleString() || 'N/A'}
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleRemove(item.variantId)}>
                  <Heart className="size-4 fill-destructive" />
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
