import { Schema, model, type Document, type Types } from 'mongoose'

export interface IProductOption extends Document {
  productId: Types.ObjectId
  name: string
  slug: string
  type: 'text' | 'color' | 'image'
  position: number
  createdAt: Date
  updatedAt: Date
}

const productOptionSchema = new Schema<IProductOption>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    type: { type: String, enum: ['text', 'color', 'image'], default: 'text' },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default model<IProductOption>('ProductOption', productOptionSchema)
