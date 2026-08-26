export interface CartItem {
  variantId: string
  productId: string
  sku: string
  name: string
  variantLabel?: string
  image?: string
  price: number
  quantity: number
}
