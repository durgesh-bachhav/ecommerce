import type { Response } from 'express'

interface ApiResponse<T = unknown> {
  status: 'success' | 'failure'
  message: string
  data?: T
  errors?: { field: string; message: string }[]
}

interface PaginatedData<T> {
  records: T[]
  total: number
  page: number
  perPage: number
  totalPages: number
}

class ResponseService {
  buildSuccess<T>(message: string, data?: T): ApiResponse<T> {
    return { status: 'success', message, data }
  }

  buildFailure(message: string, errors?: { field: string; message: string }[]): ApiResponse {
    return { status: 'failure', message, ...(errors ? { errors } : {}) }
  }

  sendResponse<T>(res: Response, response: ApiResponse<T>, statusCode = 200): void {
    res.status(statusCode).json(response)
  }

  sendSuccess<T>(res: Response, message: string, data?: T, statusCode = 200): void {
    this.sendResponse(res, this.buildSuccess(message, data), statusCode)
  }

  sendFailure(res: Response, message: string, statusCode = 400, errors?: { field: string; message: string }[]): void {
    this.sendResponse(res, this.buildFailure(message, errors), statusCode)
  }

  sendPaginated<T>(res: Response, message: string, data: PaginatedData<T>): void {
    this.sendSuccess(res, message, data)
  }

  buildLogger(level: 'error' | 'warn' | 'info', data: object): void {
    if (level === 'error') console.error(data)
    else if (level === 'warn') console.warn(data)
    else console.info(data)
  }
}

export default new ResponseService()
export type { ApiResponse, PaginatedData }
