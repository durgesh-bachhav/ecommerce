import { z } from 'zod'

export const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).optional(),
  brandId: z.string().optional(),
  shortDescription: z.string().max(500).optional(),
  description: z.string().optional(),
  specifications: z.array(z.object({ key: z.string(), value: z.string() })).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  categoryIds: z.array(z.string()).optional(),
})

export const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(200).optional(),
  brandId: z.string().nullable().optional(),
  shortDescription: z.string().max(500).optional(),
  description: z.string().optional(),
  specifications: z.array(z.object({ key: z.string(), value: z.string() })).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  categoryIds: z.array(z.string()).optional(),
})

export const createVariantSchema = z.object({
  sku: z.string().min(1).max(50),
  optionValueIds: z.array(z.string()).optional(),
  price: z.number().min(0),
  comparePrice: z.number().min(0).optional(),
  costPrice: z.number().min(0).optional(),
  weight: z.number().min(0).optional(),
  stock: z.number().int().min(0),
  isDefault: z.boolean().optional(),
  status: z.enum(['active', 'inactive']).optional(),
})

export const updateVariantSchema = z.object({
  sku: z.string().min(1).max(50).optional(),
  optionValueIds: z.array(z.string()).optional(),
  price: z.number().min(0).optional(),
  comparePrice: z.number().min(0).optional(),
  costPrice: z.number().min(0).optional(),
  weight: z.number().min(0).optional(),
  stock: z.number().int().min(0).optional(),
  isDefault: z.boolean().optional(),
  status: z.enum(['active', 'inactive']).optional(),
})

export const createOptionSchema = z.object({
  name: z.string().min(1).max(50),
  slug: z.string().min(1).max(50).optional(),
  type: z.enum(['text', 'color', 'image']).optional(),
  position: z.number().int().min(0).optional(),
  values: z
    .array(
      z.object({
        label: z.string().min(1).max(50),
        value: z.string().min(1),
        colorCode: z.string().optional(),
        image: z.string().optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .optional(),
})

export const updateOptionSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  slug: z.string().min(1).max(50).optional(),
  type: z.enum(['text', 'color', 'image']).optional(),
  position: z.number().int().min(0).optional(),
  values: z
    .array(
      z.object({
        label: z.string().min(1).max(50),
        value: z.string().min(1),
        colorCode: z.string().optional(),
        image: z.string().optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .optional(),
})

export const createMediaSchema = z.object({
  variantId: z.string().optional(),
  type: z.enum(['image', 'video', '360']).optional(),
  url: z.string().min(1),
  alt: z.string().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPrimary: z.boolean().optional(),
})

export const updateMediaSchema = z.object({
  alt: z.string().optional(),
  sortOrder: z.number().int().min(0).optional(),
  isPrimary: z.boolean().optional(),
})
