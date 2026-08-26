import api from '@/lib/api'
import type { ApiResponse, PaginatedData } from '@/types/api.types'
import type { Product, ProductDetail, Category, Brand, ProductListParams } from '@/types/product.types'

const list = async (params: ProductListParams): Promise<ApiResponse<PaginatedData<Product>>> => {
  const response = await api.get('/products', { params })
  return response.data
}

const getBySlug = async (slug: string): Promise<ApiResponse<ProductDetail>> => {
  const response = await api.get(`/products/${slug}`)
  return response.data
}

const getRelated = async (slug: string): Promise<ApiResponse<Product[]>> => {
  const response = await api.get(`/products/${slug}/related`)
  return response.data
}

const getCategories = async (): Promise<ApiResponse<Category[]>> => {
  const response = await api.get('/categories')
  return response.data
}

const getBrands = async (): Promise<ApiResponse<Brand[]>> => {
  const response = await api.get('/brands')
  return response.data
}

const ProductService = { list, getBySlug, getRelated, getCategories, getBrands }
export default ProductService
