import { z } from 'zod'

export const listInventorySchema = z.object({
  page: z.coerce.number().positive().optional(),
  perPage: z.coerce.number().positive().max(100).optional(),
  lowStock: z.coerce.boolean().optional(),
  search: z.string().optional(),
})

export const adjustStockSchema = z.object({
  quantity: z.number().int().min(0),
  reason: z.string().min(1).max(500),
})
