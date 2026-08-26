import api from '@/lib/api'
import type { ApiResponse } from '@/types/api.types'

export interface Address {
  _id: string
  type: string
  fullName: string
  mobile: string
  country: string
  state: string
  city: string
  area?: string
  landmark?: string
  addressLine1: string
  addressLine2?: string
  postalCode: string
  isDefault: boolean
}

const list = async (): Promise<ApiResponse<Address[]>> => {
  const response = await api.get('/addresses')
  return response.data
}

const AddressService = { list }
export default AddressService
