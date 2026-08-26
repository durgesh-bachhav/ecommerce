import api from '@/lib/api'
import type { Order, OrderListParams } from './orders.types'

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

const list = async (params: OrderListParams): Promise<ApiResponse<PaginatedData<Order>>> => {
  const response = await api.get('/orders', { params })
  return response.data
}

const getById = async (id: string): Promise<ApiResponse<Order>> => {
  const response = await api.get(`/orders/${id}`)
  return response.data
}

const updateStatus = async (id: string, status: string, reason?: string): Promise<ApiResponse<Order>> => {
  const response = await api.put(`/orders/${id}/status`, { status, reason })
  return response.data
}

const updateTracking = async (id: string, trackingNumber: string): Promise<ApiResponse<Order>> => {
  const response = await api.put(`/orders/${id}/tracking`, { trackingNumber })
  return response.data
}

const processRefund = async (id: string, amount: number, reason: string): Promise<ApiResponse<Order>> => {
  const response = await api.post(`/orders/${id}/refund`, { amount, reason })
  return response.data
}

const adminCancel = async (id: string, reason: string): Promise<ApiResponse<Order>> => {
  const response = await api.post(`/orders/${id}/cancel`, { reason })
  return response.data
}

const updateNotes = async (id: string, notes: string): Promise<ApiResponse<Order>> => {
  const response = await api.put(`/orders/${id}/notes`, { notes })
  return response.data
}

const OrdersService = { list, getById, updateStatus, updateTracking, processRefund, adminCancel, updateNotes }
export default OrdersService
