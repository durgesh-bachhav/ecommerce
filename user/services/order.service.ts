import api from '@/lib/api'
import type { ApiResponse, PaginatedData } from '@/types/api.types'
import type { Order } from '@/types/order.types'

interface CreateOrderInput {
  cartId: string
  addressId?: string
  shippingAddress?: {
    fullName: string
    addressLine1: string
    addressLine2?: string
    city: string
    state: string
    pincode: string
    country: string
    phone: string
  }
  shippingMethod?: string
  notes?: string
}

const create = async (data: CreateOrderInput): Promise<ApiResponse<Order>> => {
  const response = await api.post('/orders', data)
  return response.data
}

const list = async (params: { page?: number; perPage?: number; status?: string }): Promise<ApiResponse<PaginatedData<Order>>> => {
  const response = await api.get('/orders', { params })
  return response.data
}

const getById = async (id: string): Promise<ApiResponse<Order>> => {
  const response = await api.get(`/orders/${id}`)
  return response.data
}

const cancel = async (id: string, reason: string): Promise<ApiResponse<Order>> => {
  const response = await api.post(`/orders/${id}/cancel`, { reason })
  return response.data
}

const OrderService = { create, list, getById, cancel }
export default OrderService
