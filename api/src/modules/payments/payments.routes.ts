import { Router } from 'express'
import paymentsController from './payments.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'

const customerRouter = Router()
const webhookRouter = Router()

customerRouter.use(authMiddleware)

customerRouter.post('/create-order', paymentsController.createOrder.bind(paymentsController))
customerRouter.post('/verify', paymentsController.verify.bind(paymentsController))

webhookRouter.post('/razorpay', paymentsController.handleWebhook.bind(paymentsController))

export default { customer: customerRouter, webhook: webhookRouter }
