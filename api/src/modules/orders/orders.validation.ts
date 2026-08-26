import { z } from 'zod'

export const createOrderSchema = z.object({
  cartId: z.string().min(1),
  addressId: z.string().min(1).optional(),
  shippingAddress: z.object({
    fullName: z.string().min(1),
    addressLine1: z.string().min(1),
    addressLine2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(1),
    country: z.string().min(1),
    phone: z.string().min(1),
  }).optional(),
  shippingMethod: z.string().optional(),
  notes: z.string().optional(),
})

export const listOrdersSchema = z.object({
  page: z.coerce.number().positive().optional(),
  perPage: z.coerce.number().positive().max(100).optional(),
  status: z.string().optional(),
})

export const cancelOrderSchema = z.object({
  reason: z.string().min(1).max(500),
})

export const adminListOrdersSchema = z.object({
  page: z.coerce.number().positive().optional(),
  perPage: z.coerce.number().positive().max(100).optional(),
  status: z.string().optional(),
  paymentStatus: z.string().optional(),
  search: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(['confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed', 'cancelled', 'returned', 'refunded', 'on_hold']),
  reason: z.string().optional(),
})

export const updateTrackingSchema = z.object({
  trackingNumber: z.string().min(1),
})

export const processRefundSchema = z.object({
  amount: z.number().positive(),
  reason: z.string().min(1).max(500),
})

export const updateNotesSchema = z.object({
  notes: z.string().min(1),
})
