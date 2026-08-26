'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from '@/lib/auth-client'
import ProductService from '@/services/product.service'
import CartService from '@/services/cart.service'
import WishlistService from '@/services/wishlist.service'
import { useCartStore } from '@/store/cart.store'
import LoaderScreen from '@/components/shared/LoaderScreen'
import ProductCard from '@/components/product/ProductCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Heart, ShoppingCart, Minus, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import type { ProductDetail, ProductVariant, Product } from '@/types/product.types'
import api from '@/lib/api'

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: session } = useSession()
  const guestAddItem = useCartStore((s) => s.addItem)

  const [product, setProduct] = useState<ProductDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({})
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [currentImage, setCurrentImage] = useState(0)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([])

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    ProductService.getBySlug(slug).then((r) => {
      if (r.status === 'success' && r.data) {
        const productData = r.data
        setProduct(productData)

        const defaultVar = productData.variants.find((v) => v.isDefault) || productData.variants[0]
        if (defaultVar) {
          setSelectedVariant(defaultVar)
          const optionMap: Record<string, string> = {}
          if (defaultVar.optionValueIds && productData.options) {
            defaultVar.optionValueIds.forEach((ovid) => {
              for (const opt of productData.options) {
                const val = opt.values.find((v) => v._id === ovid)
                if (val) {
                  optionMap[opt.slug] = val._id
                  break
                }
              }
            })
          }
          setSelectedOptions(optionMap)
        }

        // Record view with actual ObjectId
        const body: any = { productId: productData._id }
        if (!session) {
          let sessionId = localStorage.getItem('guest-session-id')
          if (!sessionId) {
            sessionId = crypto.randomUUID()
            localStorage.setItem('guest-session-id', sessionId)
          }
          body.sessionId = sessionId
        }
        api.post('/recently-viewed', body).catch(() => {})

        // Fetch related
        ProductService.getRelated(slug).then((rel) => {
          if (rel.status === 'success' && rel.data) setRelatedProducts(rel.data)
        }).catch(() => {})
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [slug, session])

  const handleOptionSelect = (optionSlug: string, valueId: string) => {
    const newOptions = { ...selectedOptions, [optionSlug]: valueId }
    setSelectedOptions(newOptions)

    if (product) {
      const matchingVariant = product.variants.find((v) =>
        v.optionValueIds &&
        v.optionValueIds.length === Object.keys(newOptions).length &&
        v.optionValueIds.every((id) => Object.values(newOptions).includes(id))
      )
      if (matchingVariant) {
        setSelectedVariant(matchingVariant)
      }
    }
  }

  const handleAddToCart = async () => {
    if (!selectedVariant || !product) return
    setAddingToCart(true)
    try {
      if (session) {
        await CartService.addItem(selectedVariant._id, quantity)
      } else {
        guestAddItem({
          variantId: selectedVariant._id,
          productId: product._id,
          sku: selectedVariant.sku,
          name: product.name,
          price: selectedVariant.price,
          quantity,
        })
      }
      toast.success('Added to cart')
    } catch {
      toast.error('Failed to add to cart')
    } finally {
      setAddingToCart(false)
    }
  }

  const handleWishlist = async () => {
    if (!session) {
      toast.error('Please sign in to use wishlist')
      return
    }
    if (!selectedVariant || !product) return
    try {
      if (isWishlisted) {
        await WishlistService.removeItem(selectedVariant._id)
        setIsWishlisted(false)
        toast.success('Removed from wishlist')
      } else {
        await WishlistService.addItem(selectedVariant._id, product._id)
        setIsWishlisted(true)
        toast.success('Added to wishlist')
      }
    } catch {
      toast.error('Failed to update wishlist')
    }
  }

  if (loading) return <LoaderScreen />
  if (!product) return <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">Product not found</div>

  const discount = selectedVariant?.comparePrice && selectedVariant.price
    ? Math.round(((selectedVariant.comparePrice - selectedVariant.price) / selectedVariant.comparePrice) * 100)
    : 0

  const images = product.media?.filter((m) => m.type === 'image') || []

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-lg bg-muted relative overflow-hidden">
            {images.length > 0 ? (
              <img
                src={images[currentImage]?.url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">No image</div>
            )}
            {images.length > 1 && (
              <>
                <Button variant="ghost" size="icon" className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80"
                  onClick={() => setCurrentImage((i) => (i - 1 + images.length) % images.length)}>
                  <ChevronLeft className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80"
                  onClick={() => setCurrentImage((i) => (i + 1) % images.length)}>
                  <ChevronRight className="size-4" />
                </Button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={img._id}
                  onClick={() => setCurrentImage(i)}
                  className={`size-16 rounded border-2 overflow-hidden ${i === currentImage ? 'border-primary' : 'border-transparent'}`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            {product.brandId && (
              <p className="text-sm text-muted-foreground mb-1">{product.brandId.name}</p>
            )}
            <h1 className="text-2xl md:text-3xl font-bold">{product.name}</h1>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold">₹{selectedVariant?.price?.toLocaleString() || product.defaultPrice?.toLocaleString()}</span>
            {selectedVariant?.comparePrice && selectedVariant.comparePrice > selectedVariant.price && (
              <>
                <span className="text-lg text-muted-foreground line-through">₹{selectedVariant.comparePrice.toLocaleString()}</span>
                <Badge variant="destructive">-{discount}%</Badge>
              </>
            )}
          </div>

          {/* Stock */}
          {selectedVariant && (
            <p className={`text-sm ${selectedVariant.stock > 0 ? 'text-green-600' : 'text-destructive'}`}>
              {selectedVariant.stock > 0 ? `In Stock (${selectedVariant.stock} available)` : 'Out of Stock'}
            </p>
          )}

          {/* Options */}
          {product.options?.map((option) => (
            <div key={option._id}>
              <p className="text-sm font-medium mb-2 capitalize">{option.name}: {
                option.values.find((v) => v._id === selectedOptions[option.slug])?.label || ''
              }</p>
              <div className="flex flex-wrap gap-2">
                {option.values.map((val) => {
                  const isSelected = selectedOptions[option.slug] === val._id
                  return (
                    <button
                      key={val._id}
                      onClick={() => handleOptionSelect(option.slug, val._id)}
                      className={`px-4 py-2 rounded-md border text-sm transition-colors ${
                        isSelected
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-input hover:border-primary'
                      }`}
                    >
                      {option.type === 'color' && val.colorCode && (
                        <span className="inline-block size-4 rounded-full mr-2 align-middle" style={{ backgroundColor: val.colorCode }} />
                      )}
                      {val.label}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Quantity */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Qty:</span>
            <div className="flex items-center border rounded-md">
              <Button variant="ghost" size="icon-xs" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
                <Minus className="size-3" />
              </Button>
              <span className="w-12 text-center text-sm">{quantity}</span>
              <Button variant="ghost" size="icon-xs" onClick={() => setQuantity(Math.min(10, quantity + 1))}>
                <Plus className="size-3" />
              </Button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={handleAddToCart} disabled={addingToCart || !selectedVariant || selectedVariant.stock <= 0} size="lg" className="flex-1">
              <ShoppingCart className="size-4 mr-2" />
              {addingToCart ? 'Adding...' : 'Add to Cart'}
            </Button>
            <Button variant="outline" size="icon" className="size-12" onClick={handleWishlist}>
              <Heart className={`size-5 ${isWishlisted ? 'fill-destructive text-destructive' : ''}`} />
            </Button>
          </div>

          {/* Description */}
          {product.shortDescription && (
            <div>
              <h3 className="font-medium mb-2">Description</h3>
              <p className="text-sm text-muted-foreground">{product.shortDescription}</p>
            </div>
          )}

          {/* Specifications */}
          {product.specifications && product.specifications.length > 0 && (
            <div>
              <h3 className="font-medium mb-2">Specifications</h3>
              <div className="space-y-1">
                {product.specifications.map((spec, i) => (
                  <div key={i} className="flex text-sm border-b py-1">
                    <span className="text-muted-foreground w-1/3">{spec.key}</span>
                    <span>{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="mt-12">
          <h2 className="text-xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedProducts.map((rp) => (
              <ProductCard key={rp._id} product={rp} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
