import { Schema, model, type Document, type Types } from 'mongoose'

export interface IProduct extends Document {
  name: string
  slug: string
  brandId?: Types.ObjectId
  shortDescription?: string
  description?: string
  specifications: { key: string; value: string }[]
  tags: string[]
  status: 'draft' | 'published' | 'archived'
  defaultVariantId?: Types.ObjectId
  publishedAt?: Date
  createdBy?: Types.ObjectId
  updatedBy?: Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    brandId: { type: Schema.Types.ObjectId, ref: 'Brand' },
    shortDescription: { type: String },
    description: { type: String },
    specifications: [{ key: { type: String }, value: { type: String } }],
    tags: [{ type: String, lowercase: true }],
    status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    defaultVariantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant' },
    publishedAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'user' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'user' },
  },
  { timestamps: true }
)

productSchema.index({ slug: 1 }, { unique: true })
productSchema.index({ brandId: 1 })
productSchema.index({ status: 1 })
productSchema.index({ name: 'text', tags: 'text' })

export default model<IProduct>('Product', productSchema)
