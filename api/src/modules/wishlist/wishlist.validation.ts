import { z } from 'zod'

export const addWishlistItemSchema = z.object({
  variantId: z.string().min(1),
  productId: z.string().min(1),
})
