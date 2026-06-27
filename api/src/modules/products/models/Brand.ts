import { Schema, model, type Document } from 'mongoose'

export interface IBrand extends Document {
  name: string
  slug: string
  logo?: string
  description?: string
  website?: string
  status: 'active' | 'inactive'
  createdAt: Date
  updatedAt: Date
}

const brandSchema = new Schema<IBrand>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    logo: { type: String },
    description: { type: String },
    website: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
)

brandSchema.index({ slug: 1 }, { unique: true })
brandSchema.index({ name: 1 })

export default model<IBrand>('Brand', brandSchema)
