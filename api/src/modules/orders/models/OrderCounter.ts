import { Schema, model, type Document } from 'mongoose'

export interface IOrderCounter extends Document {
  sequence: number
  createdAt: Date
  updatedAt: Date
}

const orderCounterSchema = new Schema<IOrderCounter>(
  {
    sequence: { type: Number, required: true, default: 1000 },
  },
  { timestamps: true }
)

export default model<IOrderCounter>('OrderCounter', orderCounterSchema)
