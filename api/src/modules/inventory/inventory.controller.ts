import type { Request, Response } from 'express'
import inventoryService from './inventory.service'
import response from '@/shared/utils/response'
import { listInventorySchema, adjustStockSchema } from './inventory.validation'

class InventoryController {
  async list(req: Request, res: Response): Promise<void> {
    try {
      const query = listInventorySchema.parse(req.query)
      const result = await inventoryService.list(query)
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

  async getByVariantId(req: Request, res: Response): Promise<void> {
    try {
      const result = await inventoryService.getByVariantId(req.params.variantId)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async adjustStock(req: Request, res: Response): Promise<void> {
    try {
      const data = adjustStockSchema.parse(req.body)
      const result = await inventoryService.adjustStock(req.params.variantId, data.quantity, data.reason)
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

  async getLowStock(req: Request, res: Response): Promise<void> {
    try {
      const result = await inventoryService.getLowStock()
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new InventoryController()
