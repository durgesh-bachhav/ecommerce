import { Schema, model, type Document, type Types } from 'mongoose'

export interface ICartItem {
  variantId: Types.ObjectId
  productId: Types.ObjectId
  sku: string
  name: string
  variantLabel?: string
  image?: string
  price: number
  quantity: number
  stockAvailable?: number
}

export interface ICart extends Document {
  userId?: Types.ObjectId
  sessionId?: string
  items: ICartItem[]
  couponCode?: string
  discount: number
  subtotal: number
  shippingCost: number
  total: number
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}

const cartItemSchema = new Schema<ICartItem>(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    variantLabel: { type: String },
    image: { type: String },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 10 },
    stockAvailable: { type: Number },
  },
  { _id: false }
)

const cartSchema = new Schema<ICart>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true, sparse: true, unique: true },
    sessionId: { type: String, index: true, sparse: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
    couponCode: { type: String },
    discount: { type: Number, default: 0, min: 0 },
    subtotal: { type: Number, default: 0, min: 0 },
    shippingCost: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
)

export default model<ICart>('Cart', cartSchema)
