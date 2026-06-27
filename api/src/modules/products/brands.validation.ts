import { z } from 'zod'

export const createBrandSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).optional(),
  logo: z.string().optional(),
  description: z.string().max(500).optional(),
  website: z.string().url().optional().or(z.literal('')),
})

export const updateBrandSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  slug: z.string().min(1).max(100).optional(),
  logo: z.string().optional(),
  description: z.string().max(500).optional(),
  website: z.string().url().optional().or(z.literal('')),
  status: z.enum(['active', 'inactive']).optional(),
})
