import { Schema, model, type Document, type Types } from 'mongoose'

export interface IInventory extends Document {
  variantId: Types.ObjectId
  sku: string
  quantity: number
  reservedQuantity: number
  lowStockThreshold: number
  isTracked: boolean
  allowBackorder: boolean
  createdAt: Date
  updatedAt: Date
}

const inventorySchema = new Schema<IInventory>(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true, unique: true },
    sku: { type: String, required: true, trim: true, uppercase: true },
    quantity: { type: Number, required: true, default: 0, min: 0 },
    reservedQuantity: { type: Number, required: true, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    isTracked: { type: Boolean, default: true },
    allowBackorder: { type: Boolean, default: false },
  },
  { timestamps: true }
)

inventorySchema.index({ variantId: 1 }, { unique: true })
inventorySchema.index({ sku: 1 })

export default model<IInventory>('Inventory', inventorySchema)
