import { Schema, model, type Document, type Types } from 'mongoose'

export interface IRecentlyViewed extends Document {
  userId?: Types.ObjectId
  sessionId?: string
  productId: Types.ObjectId
  viewedAt: Date
  createdAt: Date
  updatedAt: Date
}

const recentlyViewedSchema = new Schema<IRecentlyViewed>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    sessionId: { type: String },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

recentlyViewedSchema.index({ userId: 1, productId: 1 }, { unique: true, sparse: true })
recentlyViewedSchema.index({ sessionId: 1, productId: 1 }, { unique: true, sparse: true })
recentlyViewedSchema.index({ viewedAt: -1 })

export default model<IRecentlyViewed>('RecentlyViewed', recentlyViewedSchema)
