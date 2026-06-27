import { Schema, model, type Document, type Types } from 'mongoose'

export interface IProductOptionValue extends Document {
  optionId: Types.ObjectId
  label: string
  value: string
  colorCode?: string
  image?: string
  position: number
  createdAt: Date
  updatedAt: Date
}

const productOptionValueSchema = new Schema<IProductOptionValue>(
  {
    optionId: { type: Schema.Types.ObjectId, ref: 'ProductOption', required: true, index: true },
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    colorCode: { type: String },
    image: { type: String },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default model<IProductOptionValue>('ProductOptionValue', productOptionValueSchema)
