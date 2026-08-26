import api from '@/lib/api'
import type { ApiResponse } from '@/types/api.types'

interface RazorpayOrderResponse {
  razorpayOrderId: string
  amount: number
  currency: string
  keyId: string
}

interface VerifyResponse {
  orderId: string
  orderNumber: string
  status: string
}

const createOrder = async (orderId: string): Promise<ApiResponse<RazorpayOrderResponse>> => {
  const response = await api.post('/payments/create-order', { orderId })
  return response.data
}

const verify = async (data: {
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}): Promise<ApiResponse<VerifyResponse>> => {
  const response = await api.post('/payments/verify', data)
  return response.data
}

const PaymentService = { createOrder, verify }
export default PaymentService
