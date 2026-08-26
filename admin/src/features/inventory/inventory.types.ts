export interface InventoryRecord {
  _id: string
  variantId: {
    _id: string
    sku: string
    price: number
    productId: {
      _id: string
      name: string
      slug: string
    }
  }
  sku: string
  quantity: number
  reservedQuantity: number
  lowStockThreshold: number
  isTracked: boolean
  allowBackorder: boolean
  createdAt: string
  updatedAt: string
}
