import api from '@/lib/api'
import type { ApiResponse } from '@/types/api.types'
import type { CartItem } from '@/types/cart.types'

interface CartData {
  _id: string
  items: CartItem[]
  subtotal: number
  discount: number
  shippingCost: number
  total: number
}

const get = async (): Promise<ApiResponse<CartData>> => {
  const response = await api.get('/cart')
  return response.data
}

const addItem = async (variantId: string, quantity: number): Promise<ApiResponse<CartData>> => {
  const response = await api.post('/cart/items', { variantId, quantity })
  return response.data
}

const updateQuantity = async (variantId: string, quantity: number): Promise<ApiResponse<CartData>> => {
  const response = await api.put(`/cart/items/${variantId}`, { quantity })
  return response.data
}

const removeItem = async (variantId: string): Promise<ApiResponse<CartData>> => {
  const response = await api.delete(`/cart/items/${variantId}`)
  return response.data
}

const clear = async (): Promise<ApiResponse<CartData>> => {
  const response = await api.delete('/cart')
  return response.data
}

const merge = async (items: CartItem[]): Promise<ApiResponse<CartData>> => {
  const response = await api.post('/cart/merge', { items })
  return response.data
}

const CartService = { get, addItem, updateQuantity, removeItem, clear, merge }
export default CartService
