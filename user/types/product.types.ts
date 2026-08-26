export interface Product {
  _id: string
  name: string
  slug: string
  brandId?: { _id: string; name: string; slug: string; logo?: string }
  shortDescription?: string
  description?: string
  specifications?: { key: string; value: string }[]
  tags?: string[]
  status: string
  categories?: { _id: string; name: string; slug: string }[]
  defaultPrice?: number
  comparePrice?: number
  thumbnail?: string
  variantCount?: number
  createdAt: string
}

export interface ProductVariant {
  _id: string
  productId: string
  sku: string
  optionValueIds: string[]
  price: number
  comparePrice?: number
  isDefault: boolean
  status: string
  stock: number
  lowStockThreshold: number
}

export interface ProductOption {
  _id: string
  name: string
  slug: string
  type?: string
  position?: number
  values: ProductOptionValue[]
}

export interface ProductOptionValue {
  _id: string
  optionId: string
  label: string
  value: string
  colorCode?: string
  image?: string
  position?: number
}

export interface ProductMedia {
  _id: string
  url: string
  alt?: string
  type: string
  sortOrder: number
  isPrimary: boolean
}

export interface ProductDetail extends Product {
  options: ProductOption[]
  variants: ProductVariant[]
  media: ProductMedia[]
}

export interface Category {
  _id: string
  name: string
  slug: string
  parentId?: string
  level: number
  image?: string
}

export interface Brand {
  _id: string
  name: string
  slug: string
  logo?: string
}

export interface ProductListParams {
  page?: number
  perPage?: number
  categoryId?: string
  brandId?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  sort?: string
}
