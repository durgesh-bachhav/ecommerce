import { Schema, model, type Document, type Types } from 'mongoose'

export interface IProductMedia extends Document {
  productId: Types.ObjectId
  variantId?: Types.ObjectId
  type: 'image' | 'video' | '360'
  url: string
  alt?: string
  sortOrder: number
  isPrimary: boolean
  createdAt: Date
}

const productMediaSchema = new Schema<IProductMedia>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant' },
    type: { type: String, enum: ['image', 'video', '360'], default: 'image' },
    url: { type: String, required: true },
    alt: { type: String },
    sortOrder: { type: Number, default: 0 },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
)

productMediaSchema.index({ productId: 1, sortOrder: 1 })
productMediaSchema.index({ variantId: 1 })

export default model<IProductMedia>('ProductMedia', productMediaSchema)
