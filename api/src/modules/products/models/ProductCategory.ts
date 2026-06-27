import { Schema, model, type Document, type Types } from 'mongoose'

export interface IProductCategory extends Document {
  productId: Types.ObjectId
  categoryId: Types.ObjectId
  isPrimary: boolean
  createdAt: Date
}

const productCategorySchema = new Schema<IProductCategory>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
)

productCategorySchema.index({ productId: 1 })
productCategorySchema.index({ categoryId: 1 })
productCategorySchema.index({ productId: 1, categoryId: 1 }, { unique: true })

export default model<IProductCategory>('ProductCategory', productCategorySchema)
