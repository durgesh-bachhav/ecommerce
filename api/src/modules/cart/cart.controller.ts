import type { Request, Response } from 'express'
import cartService from './cart.service'
import response from '@/shared/utils/response'
import { addCartItemSchema, updateCartItemSchema, mergeCartSchema } from './cart.validation'

class CartController {
  async get(req: Request, res: Response): Promise<void> {
    try {
      const result = await cartService.get(req.user!.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async addItem(req: Request, res: Response): Promise<void> {
    try {
      const data = addCartItemSchema.parse(req.body)
      const result = await cartService.addItem(req.user!.id, data)
      const statusCode = result.status === 'success' ? 200 : 400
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

  async updateQuantity(req: Request, res: Response): Promise<void> {
    try {
      const data = updateCartItemSchema.parse(req.body)
      const result = await cartService.updateQuantity(req.user!.id, req.params.variantId, data.quantity)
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

  async removeItem(req: Request, res: Response): Promise<void> {
    try {
      const result = await cartService.removeItem(req.user!.id, req.params.variantId)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async clear(req: Request, res: Response): Promise<void> {
    try {
      const result = await cartService.clear(req.user!.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async merge(req: Request, res: Response): Promise<void> {
    try {
      const data = mergeCartSchema.parse(req.body)
      const result = await cartService.merge(req.user!.id, data.items)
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

export default new CartController()
