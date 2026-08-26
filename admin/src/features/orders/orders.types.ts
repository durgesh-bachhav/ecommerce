export interface OrderItem {
  variantId: string
  productId: string
  sku: string
  name: string
  variantLabel?: string
  image?: string
  price: number
  quantity: number
  total: number
}

export interface ShippingAddress {
  fullName: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  country: string
  phone: string
}

export interface Order {
  _id: string
  orderNumber: string
  userId: string
  email: string
  status: string
  items: OrderItem[]
  shippingAddress: ShippingAddress
  billingAddress?: ShippingAddress
  shippingMethod?: string
  shippingCost: number
  subtotal: number
  discount: number
  total: number
  paidAmount?: number
  paymentStatus: string
  razorpayOrderId?: string
  razorpayPaymentId?: string
  notes?: string
  trackingNumber?: string
  deliveredAt?: string
  cancelledAt?: string
  returnedAt?: string
  refundedAt?: string
  cancellationReason?: string
  returnReason?: string
  refundAmount?: number
  createdAt: string
  updatedAt: string
}

export interface OrderListParams {
  page?: number
  perPage?: number
  status?: string
  paymentStatus?: string
  search?: string
  startDate?: string
  endDate?: string
}
