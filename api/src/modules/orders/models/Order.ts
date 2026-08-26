import { Schema, model, type Document, type Types } from 'mongoose'

export interface IOrderItem {
  variantId: Types.ObjectId
  productId: Types.ObjectId
  sku: string
  name: string
  variantLabel?: string
  image?: string
  price: number
  quantity: number
  total: number
}

export interface IShippingAddress {
  fullName: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  pincode: string
  country: string
  phone: string
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'returned' | 'refunded' | 'payment_failed' | 'on_hold'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'

export interface IOrder extends Document {
  orderNumber: string
  userId: Types.ObjectId
  email: string
  status: OrderStatus
  items: IOrderItem[]
  shippingAddress: IShippingAddress
  billingAddress?: IShippingAddress
  shippingMethod?: string
  shippingCost: number
  subtotal: number
  discount: number
  couponCode?: string
  total: number
  paidAmount?: number
  paymentStatus: PaymentStatus
  razorpayOrderId?: string
  razorpayPaymentId?: string
  razorpaySignature?: string
  notes?: string
  trackingNumber?: string
  deliveredAt?: Date
  cancelledAt?: Date
  returnedAt?: Date
  refundedAt?: Date
  cancellationReason?: string
  returnReason?: string
  refundAmount?: number
  createdAt: Date
  updatedAt: Date
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    variantLabel: { type: String },
    image: { type: String },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false }
)

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    fullName: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, required: true },
    phone: { type: String, required: true },
  },
  { _id: false }
)

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    email: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed', 'cancelled', 'returned', 'refunded', 'payment_failed', 'on_hold'],
      default: 'pending',
    },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: { type: shippingAddressSchema, required: true },
    billingAddress: { type: shippingAddressSchema },
    shippingMethod: { type: String },
    shippingCost: { type: Number, required: true, default: 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, default: 0, min: 0 },
    couponCode: { type: String },
    total: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
      default: 'pending',
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    notes: { type: String },
    trackingNumber: { type: String },
    deliveredAt: { type: Date },
    cancelledAt: { type: Date },
    returnedAt: { type: Date },
    refundedAt: { type: Date },
    cancellationReason: { type: String },
    returnReason: { type: String },
    refundAmount: { type: Number, min: 0 },
  },
  { timestamps: true }
)

orderSchema.index({ orderNumber: 1 }, { unique: true })
orderSchema.index({ userId: 1 })
orderSchema.index({ status: 1 })
orderSchema.index({ paymentStatus: 1 })
orderSchema.index({ createdAt: -1 })
orderSchema.index({ userId: 1, status: 1 })

export default model<IOrder>('Order', orderSchema)
