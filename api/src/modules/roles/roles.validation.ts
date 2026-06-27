import { z } from 'zod'

export const createAdminUserSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  role: z.string().min(1),
})

export const updateAdminUserSchema = z.object({
  role: z.string().min(1).optional(),
  status: z.enum(['active', 'blocked', 'suspended']).optional(),
})

export const setUserPasswordSchema = z.object({
  newPassword: z.string().min(8).max(128),
})
