import { z } from 'zod'

export const updateProfileSchema = z.object({
  firstName: z.string().max(50).optional(),
  lastName: z.string().max(50).optional(),
  mobile: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid mobile number with country code').optional(),
})

export const createAddressSchema = z.object({
  type: z.enum(['home', 'office', 'billing', 'shipping']),
  fullName: z.string().min(1).max(100),
  mobile: z.string().min(1),
  country: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  city: z.string().min(1).max(100),
  area: z.string().max(100).optional(),
  landmark: z.string().max(255).optional(),
  addressLine1: z.string().min(1).max(255),
  addressLine2: z.string().max(255).optional(),
  postalCode: z.string().min(1),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isDefault: z.boolean().optional(),
})

export const updateAddressSchema = createAddressSchema.partial()
