import api from '@/lib/api'
import type { ApiResponse } from '@/types/api.types'

interface WishlistItem {
  variantId: string
  productId: string
  addedAt: string
}

interface WishlistData {
  _id: string
  items: WishlistItem[]
}

const get = async (): Promise<ApiResponse<WishlistData>> => {
  const response = await api.get('/wishlist')
  return response.data
}

const addItem = async (variantId: string, productId: string): Promise<ApiResponse<WishlistData>> => {
  const response = await api.post('/wishlist/items', { variantId, productId })
  return response.data
}

const removeItem = async (variantId: string): Promise<ApiResponse<WishlistData>> => {
  const response = await api.delete(`/wishlist/items/${variantId}`)
  return response.data
}

const WishlistService = { get, addItem, removeItem }
export default WishlistService
