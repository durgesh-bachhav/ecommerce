'use client'

import Link from 'next/link'
import type { Product } from '@/types/product.types'
import { Button } from '@/components/ui/button'
import { Heart } from 'lucide-react'

interface Props {
  product: Product
  onWishlistToggle?: (productId: string, variantId: string) => void
  isWishlisted?: boolean
}

export default function ProductCard({ product, onWishlistToggle, isWishlisted }: Props) {
  const discount = product.comparePrice && product.defaultPrice
    ? Math.round(((product.comparePrice - product.defaultPrice) / product.comparePrice) * 100)
    : 0

  return (
    <Link href={`/products/${product.slug}`} className="group">
      <div className="rounded-lg border bg-card overflow-hidden transition-shadow hover:shadow-md">
        <div className="aspect-square bg-muted relative">
          {product.thumbnail ? (
            <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">
              No image
            </div>
          )}
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded">
              -{discount}%
            </span>
          )}
          {onWishlistToggle && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 bg-background/80 hover:bg-background"
              onClick={(e) => {
                e.preventDefault()
                onWishlistToggle(product._id, product.slug)
              }}
            >
              <Heart className={`size-4 ${isWishlisted ? 'fill-destructive text-destructive' : ''}`} />
            </Button>
          )}
        </div>
        <div className="p-3 space-y-1">
          <p className="text-xs text-muted-foreground truncate">{product.brandId?.name}</p>
          <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">{product.name}</h3>
          <div className="flex items-center gap-2">
            <span className="font-semibold">₹{product.defaultPrice?.toLocaleString()}</span>
            {product.comparePrice && product.comparePrice > (product.defaultPrice || 0) && (
              <span className="text-sm text-muted-foreground line-through">₹{product.comparePrice?.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
