import type { Request, Response } from 'express'
import productsService from './products.service'
import response from '@/shared/utils/response'
import {
  createProductSchema,
  updateProductSchema,
  createVariantSchema,
  updateVariantSchema,
  createOptionSchema,
  updateOptionSchema,
  createMediaSchema,
  updateMediaSchema,
} from './products.validation'

class ProductsController {
  async listPublished(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.listPublished({
        page: Math.abs(Number(req.query.page) || 1),
        perPage: Math.abs(Number(req.query.perPage) || 12),
        categoryId: req.query.categoryId as string,
        brandId: req.query.brandId as string,
        search: req.query.search as string,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        sort: req.query.sort as string,
      })
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getPublishedBySlug(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.getPublishedBySlug(req.params.slug)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getRelated(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.getRelated(req.params.slug)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.list({
        page: Math.abs(Number(req.query.page) || 1),
        perPage: Math.abs(Number(req.query.perPage) || 10),
        status: req.query.status as string,
        brandId: req.query.brandId as string,
        categoryId: req.query.categoryId as string,
        search: req.query.search as string,
      })
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getBySlug(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.getBySlug(req.params.slug)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const data = createProductSchema.parse(req.body)
      const result = await productsService.create(data)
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
      const data = updateProductSchema.parse(req.body)
      const result = await productsService.update(req.params.slug, data)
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
      const result = await productsService.remove(req.params.slug)
      const statusCode = result.status === 'success' ? 200 : 400
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  // ---- Options ----

  async listOptions(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.listOptions(req.params.slug)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async createOption(req: Request, res: Response): Promise<void> {
    try {
      const data = createOptionSchema.parse(req.body)
      const result = await productsService.createOption(req.params.slug, data)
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

  async updateOption(req: Request, res: Response): Promise<void> {
    try {
      const data = updateOptionSchema.parse(req.body)
      const result = await productsService.updateOption(req.params.optionId, data)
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

  async removeOption(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.removeOption(req.params.optionId)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  // ---- Variants ----

  async listVariants(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.listVariants(req.params.slug)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async createVariant(req: Request, res: Response): Promise<void> {
    try {
      const data = createVariantSchema.parse(req.body)
      const result = await productsService.createVariant(req.params.slug, data)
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

  async updateVariant(req: Request, res: Response): Promise<void> {
    try {
      const data = updateVariantSchema.parse(req.body)
      const result = await productsService.updateVariant(req.params.variantId, data)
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

  async removeVariant(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.removeVariant(req.params.variantId)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  // ---- Media ----

  async listMedia(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.listMedia(req.params.slug)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async createMedia(req: Request, res: Response): Promise<void> {
    try {
      const data = createMediaSchema.parse(req.body)
      const result = await productsService.createMedia(req.params.slug, data)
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

  async updateMedia(req: Request, res: Response): Promise<void> {
    try {
      const data = updateMediaSchema.parse(req.body)
      const result = await productsService.updateMedia(req.params.mediaId, data)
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

  async removeMedia(req: Request, res: Response): Promise<void> {
    try {
      const result = await productsService.removeMedia(req.params.mediaId)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new ProductsController()
