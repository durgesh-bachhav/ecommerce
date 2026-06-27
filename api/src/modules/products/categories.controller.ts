import type { Request, Response } from 'express'
import categoriesService from './categories.service'
import response from '@/shared/utils/response'
import { createCategorySchema, updateCategorySchema } from './categories.validation'

class CategoriesController {
  async list(req: Request, res: Response): Promise<void> {
    try {
      const result = await categoriesService.list()
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getBySlug(req: Request, res: Response): Promise<void> {
    try {
      const result = await categoriesService.getBySlug(req.params.slug)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const data = createCategorySchema.parse(req.body)
      const result = await categoriesService.create(data)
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

  async update(req: Request, res: Response): Promise<void> {
    try {
      const data = updateCategorySchema.parse(req.body)
      const result = await categoriesService.update(req.params.slug, data)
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

  async remove(req: Request, res: Response): Promise<void> {
    try {
      const result = await categoriesService.remove(req.params.slug)
      const statusCode = result.status === 'success' ? 200 : 400
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new CategoriesController()
