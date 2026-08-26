import { z } from 'zod'

export const addCartItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
})

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1).max(10),
})

export const mergeCartSchema = z.object({
  items: z.array(z.object({
    variantId: z.string().min(1),
    productId: z.string().min(1),
    sku: z.string().min(1),
    name: z.string().min(1),
    variantLabel: z.string().optional(),
    image: z.string().optional(),
    price: z.number().min(0),
    quantity: z.number().int().min(1).max(10),
  })),
})
