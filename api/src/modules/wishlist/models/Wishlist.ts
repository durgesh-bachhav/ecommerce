import { Schema, model, type Document, type Types } from 'mongoose'

export interface IWishlistItem {
  variantId: Types.ObjectId
  productId: Types.ObjectId
  addedAt: Date
}

export interface IWishlist extends Document {
  userId: Types.ObjectId
  items: IWishlistItem[]
  createdAt: Date
  updatedAt: Date
}

const wishlistItemSchema = new Schema<IWishlistItem>(
  {
    variantId: { type: Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
)

const wishlistSchema = new Schema<IWishlist>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: { type: [wishlistItemSchema], default: [] },
  },
  { timestamps: true }
)

export default model<IWishlist>('Wishlist', wishlistSchema)
