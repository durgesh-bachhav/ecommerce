export interface ApiResponse<T = unknown> {
  status: 'success' | 'failure'
  message: string
  data?: T
}

export interface PaginatedData<T> {
  records: T[]
  total: number
  page: number
  perPage: number
  totalPages: number
}
