import { Schema, model, type Document, type Types } from 'mongoose'

export interface IAddress extends Document {
  userId: Types.ObjectId
  type: 'home' | 'office' | 'billing' | 'shipping'
  fullName: string
  mobile: string
  country: string
  state: string
  city: string
  area?: string
  landmark?: string
  addressLine1: string
  addressLine2?: string
  postalCode: string
  latitude?: number
  longitude?: number
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
}

const addressSchema = new Schema<IAddress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['home', 'office', 'billing', 'shipping'], required: true },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true },
    country: { type: String, required: true },
    state: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String },
    landmark: { type: String },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    postalCode: { type: String, required: true },
    latitude: { type: Number },
    longitude: { type: Number },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
)

addressSchema.index({ userId: 1, isDefault: 1 })

export default model<IAddress>('Address', addressSchema)
