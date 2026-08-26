import { z } from 'zod'

export const recordViewSchema = z.object({
  productId: z.string().min(1),
  sessionId: z.string().optional(),
})
