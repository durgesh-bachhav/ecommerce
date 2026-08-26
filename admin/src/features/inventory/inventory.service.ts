import api from '@/lib/api'
import type { InventoryRecord } from './inventory.types'

interface ApiResponse<T> {
  status: string
  message: string
  data?: T
}

interface PaginatedData<T> {
  records: T[]
  total: number
  page: number
  perPage: number
  totalPages: number
}

const list = async (params: { page?: number; perPage?: number; lowStock?: boolean; search?: string }): Promise<ApiResponse<PaginatedData<InventoryRecord>>> => {
  const response = await api.get('/inventory', { params })
  return response.data
}

const adjustStock = async (variantId: string, quantity: number, reason: string): Promise<ApiResponse<InventoryRecord>> => {
  const response = await api.put(`/inventory/${variantId}`, { quantity, reason })
  return response.data
}

const getLowStock = async (): Promise<ApiResponse<InventoryRecord[]>> => {
  const response = await api.get('/inventory/low-stock')
  return response.data
}

const InventoryService = { list, adjustStock, getLowStock }
export default InventoryService
