import { Schema, model, type Document, type Types } from 'mongoose'

export interface ILoginHistory extends Document {
  userId: Types.ObjectId
  ip: string
  country?: string
  city?: string
  browser?: string
  device?: string
  platform?: string
  status: 'success' | 'failed'
  failureReason?: string
  loginAt: Date
}

const loginHistorySchema = new Schema<ILoginHistory>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  ip: { type: String, required: true },
  country: { type: String },
  city: { type: String },
  browser: { type: String },
  device: { type: String },
  platform: { type: String },
  status: { type: String, enum: ['success', 'failed'], required: true },
  failureReason: { type: String },
  loginAt: { type: Date, default: Date.now },
})

loginHistorySchema.index({ userId: 1, loginAt: -1 })

export default model<ILoginHistory>('LoginHistory', loginHistorySchema)
