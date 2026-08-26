import type { Request, Response } from 'express'
import ordersService from './orders.service'
import response from '@/shared/utils/response'
import {
  createOrderSchema,
  listOrdersSchema,
  cancelOrderSchema,
  adminListOrdersSchema,
  updateOrderStatusSchema,
  updateTrackingSchema,
  processRefundSchema,
  updateNotesSchema,
} from './orders.validation'

class OrdersController {
  async create(req: Request, res: Response): Promise<void> {
    try {
      const data = createOrderSchema.parse(req.body)
      const result = await ordersService.create(req.user!.id, { ...data, email: req.user!.email })
      const statusCode = result.status === 'success' ? 201 : 400
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const query = listOrdersSchema.parse(req.query)
      const result = await ordersService.list(req.user!.id, query)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const result = await ordersService.getById(req.user!.id, req.params.id)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async cancel(req: Request, res: Response): Promise<void> {
    try {
      const { reason } = cancelOrderSchema.parse(req.body)
      const result = await ordersService.cancel(req.user!.id, req.params.id, reason)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async adminList(req: Request, res: Response): Promise<void> {
    try {
      const query = adminListOrdersSchema.parse(req.query)
      const result = await ordersService.adminList(query)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async adminGetById(req: Request, res: Response): Promise<void> {
    try {
      const result = await ordersService.adminGetById(req.params.id)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const data = updateOrderStatusSchema.parse(req.body)
      const result = await ordersService.updateStatus(req.params.id, data.status as any, data.reason)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async updateTracking(req: Request, res: Response): Promise<void> {
    try {
      const data = updateTrackingSchema.parse(req.body)
      const result = await ordersService.updateTracking(req.params.id, data.trackingNumber)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async processRefund(req: Request, res: Response): Promise<void> {
    try {
      const data = processRefundSchema.parse(req.body)
      const result = await ordersService.processRefund(req.params.id, data.amount, data.reason)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async adminCancel(req: Request, res: Response): Promise<void> {
    try {
      const { reason } = cancelOrderSchema.parse(req.body)
      const result = await ordersService.adminCancel(req.params.id, reason)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async updateNotes(req: Request, res: Response): Promise<void> {
    try {
      const data = updateNotesSchema.parse(req.body)
      const result = await ordersService.updateNotes(req.params.id, data.notes)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      if (error.name === 'ZodError') {
        response.sendFailure(res, 'Validation failed', 422, error.errors?.map((e: any) => ({ field: e.path.join('.'), message: e.message })))
        return
      }
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new OrdersController()
