import type { Request, Response } from 'express'
import paymentsService from './payments.service'
import response from '@/shared/utils/response'
import { createRazorpayOrderSchema, verifyPaymentSchema } from './payments.validation'

class PaymentsController {
  async createOrder(req: Request, res: Response): Promise<void> {
    try {
      const data = createRazorpayOrderSchema.parse(req.body)
      const result = await paymentsService.createOrder(req.user!.id, data.orderId)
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

  async verify(req: Request, res: Response): Promise<void> {
    try {
      const data = verifyPaymentSchema.parse(req.body)
      const result = await paymentsService.verify(req.user!.id, data)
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

  async handleWebhook(req: Request, res: Response): Promise<void> {
    try {
      const signature = req.headers['x-razorpay-signature'] as string
      if (!signature) {
        response.sendFailure(res, 'Missing signature', 401)
        return
      }

      const rawBody = req.rawBody || JSON.stringify(req.body)
      const isValid = paymentsService.verifyWebhookSignature(rawBody, signature)
      if (!isValid) {
        response.sendFailure(res, 'Invalid signature', 401)
        return
      }

      const event = req.body.event
      const payload = req.body.payload
      const result = await paymentsService.handleWebhook(event, payload)
      response.sendResponse(res, result)
    } catch (error: any) {
      response.buildLogger('error', error)
      response.sendFailure(res, 'Something went wrong')
    }
  }
}

export default new PaymentsController()
