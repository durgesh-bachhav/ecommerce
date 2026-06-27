import { Schema, model, type Document, type Types } from 'mongoose'

export interface ICategory extends Document {
  name: string
  slug: string
  description?: string
  parentId?: Types.ObjectId
  level: number
  path: Types.ObjectId[]
  image?: string
  sortOrder: number
  isFeatured: boolean
  status: 'active' | 'inactive'
  seo?: { metaTitle?: string; metaDescription?: string }
  createdAt: Date
  updatedAt: Date
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String },
    parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    level: { type: Number, default: 0 },
    path: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    image: { type: String },
    sortOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    seo: {
      type: { metaTitle: String, metaDescription: String },
      default: {},
    },
  },
  { timestamps: true }
)

categorySchema.index({ slug: 1 }, { unique: true })
categorySchema.index({ parentId: 1 })
categorySchema.index({ status: 1 })
categorySchema.index({ sortOrder: 1 })

export default model<ICategory>('Category', categorySchema)
