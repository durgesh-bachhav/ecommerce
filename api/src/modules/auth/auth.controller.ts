import type { Request, Response } from 'express'
import authService from './auth.service'
import response from '@/shared/utils/response'
import { updateProfileSchema, createAddressSchema, updateAddressSchema } from './auth.validation'

class AuthController {
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.getProfile(req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const data = updateProfileSchema.parse(req.body)
      const result = await authService.updateProfile(req.headers, data)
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

  async deleteAccount(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.softDeleteAccount(req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async listAddresses(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.listAddresses(req.user!.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getAddress(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.getAddress(req.user!.id, req.params.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async createAddress(req: Request, res: Response): Promise<void> {
    try {
      const data = createAddressSchema.parse(req.body)
      const result = await authService.createAddress(req.user!.id, data)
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

  async updateAddress(req: Request, res: Response): Promise<void> {
    try {
      const data = updateAddressSchema.parse(req.body)
      const result = await authService.updateAddress(req.user!.id, req.params.id, data)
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

  async deleteAddress(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.deleteAddress(req.user!.id, req.params.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async setDefaultAddress(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.setDefaultAddress(req.user!.id, req.params.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async listSessions(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.listSessions(req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async revokeSession(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.revokeSession(req.headers, req.params.id)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async revokeOtherSessions(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.revokeOtherSessions(req.headers)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async listLoginHistory(req: Request, res: Response): Promise<void> {
    try {
      const page = Math.abs(Number(req.query.page) || 1)
      const perPage = Math.abs(Number(req.query.perPage) || 10)
      const result = await authService.listLoginHistory(req.user!.id, { page, perPage })
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async listCustomers(req: Request, res: Response): Promise<void> {
    try {
      const page = Math.abs(Number(req.query.page) || 1)
      const perPage = Math.abs(Number(req.query.perPage) || 10)
      const result = await authService.listCustomers({ page, perPage }, req)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async getCustomer(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.getCustomer(req.headers, req.params.id)
      const statusCode = result.status === 'success' ? 200 : 404
      response.sendResponse(res, result, statusCode)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }

  async updateCustomerStatus(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.body
      const result = await authService.updateCustomerStatus(req.headers, req.params.id, status)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new AuthController()
