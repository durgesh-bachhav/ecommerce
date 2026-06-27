import type { Request, Response } from 'express'
import rolesService from './roles.service'
import response from '@/shared/utils/response'
import {
  createAdminUserSchema,
  updateAdminUserSchema,
  setUserPasswordSchema,
} from './roles.validation'

class RolesController {
  async listRoles(req: Request, res: Response): Promise<void> {
    try {
      const result = await rolesService.listRoles()
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getRole(req: Request, res: Response): Promise<void> {
    try {
      const result = await rolesService.getRole(req.params.slug)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async listPermissions(req: Request, res: Response): Promise<void> {
    try {
      const result = await rolesService.listPermissions()
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async listAdminUsers(req: Request, res: Response): Promise<void> {
    try {
      const page = Math.abs(Number(req.query.page) || 1)
      const perPage = Math.abs(Number(req.query.perPage) || 10)
      const result = await rolesService.listAdminUsers({ page, perPage }, req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async createAdminUser(req: Request, res: Response): Promise<void> {
    try {
      const data = createAdminUserSchema.parse(req.body)
      const result = await rolesService.createAdminUser(data, req.headers)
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

  async updateAdminUser(req: Request, res: Response): Promise<void> {
    try {
      const data = updateAdminUserSchema.parse(req.body)
      const result = await rolesService.updateAdminUser(req.params.id, data, req.headers)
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

  async banUser(req: Request, res: Response): Promise<void> {
    try {
      const result = await rolesService.banUser(req.params.id, req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async unbanUser(req: Request, res: Response): Promise<void> {
    try {
      const result = await rolesService.unbanUser(req.params.id, req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async setUserPassword(req: Request, res: Response): Promise<void> {
    try {
      const data = setUserPasswordSchema.parse(req.body)
      const result = await rolesService.setUserPassword(req.params.id, data.newPassword, req.headers)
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

export default new RolesController()
