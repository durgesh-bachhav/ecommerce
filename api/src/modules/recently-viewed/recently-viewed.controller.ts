import type { Request, Response } from 'express'
import recentlyViewedService from './recently-viewed.service'
import response from '@/shared/utils/response'
import { recordViewSchema } from './recently-viewed.validation'

class RecentlyViewedController {
  async record(req: Request, res: Response): Promise<void> {
    try {
      const data = recordViewSchema.parse(req.body)
      const result = await recentlyViewedService.record(
        req.user?.id,
        data.sessionId,
        data.productId
      )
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

  async get(req: Request, res: Response): Promise<void> {
    try {
      const sessionId = req.query.sessionId as string | undefined
      const result = await recentlyViewedService.get(req.user?.id, sessionId)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new RecentlyViewedController()
