import { Schema, model, type Document, type Types } from 'mongoose'

export interface IProductVariant extends Document {
  productId: Types.ObjectId
  sku: string
  optionValueIds: Types.ObjectId[]
  price: number
  comparePrice?: number
  costPrice?: number
  weight?: number
  isDefault: boolean
  status: 'active' | 'inactive'
  createdAt: Date
  updatedAt: Date
}

const productVariantSchema = new Schema<IProductVariant>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    optionValueIds: [{ type: Schema.Types.ObjectId, ref: 'ProductOptionValue' }],
    price: { type: Number, required: true, min: 0 },
    comparePrice: { type: Number, min: 0 },
    costPrice: { type: Number, min: 0 },
    weight: { type: Number },
    isDefault: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
)

productVariantSchema.index({ sku: 1 }, { unique: true })

export default model<IProductVariant>('ProductVariant', productVariantSchema)
