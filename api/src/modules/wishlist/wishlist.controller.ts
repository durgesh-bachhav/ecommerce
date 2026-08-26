import type { Request, Response } from 'express'
import wishlistService from './wishlist.service'
import response from '@/shared/utils/response'
import { addWishlistItemSchema } from './wishlist.validation'

class WishlistController {
  async get(req: Request, res: Response): Promise<void> {
    try {
      const result = await wishlistService.get(req.user!.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async addItem(req: Request, res: Response): Promise<void> {
    try {
      const data = addWishlistItemSchema.parse(req.body)
      const result = await wishlistService.addItem(req.user!.id, data.variantId, data.productId)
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

  async removeItem(req: Request, res: Response): Promise<void> {
    try {
      const result = await wishlistService.removeItem(req.user!.id, req.params.variantId)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async clear(req: Request, res: Response): Promise<void> {
    try {
      const result = await wishlistService.clear(req.user!.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async adminList(req: Request, res: Response): Promise<void> {
    try {
      const result = await wishlistService.adminList({ page: Number(req.query.page), perPage: Number(req.query.perPage) })
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new WishlistController()
