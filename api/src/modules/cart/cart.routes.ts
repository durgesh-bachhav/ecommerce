import { Router } from 'express'
import cartController from './cart.controller'
import { authMiddleware } from '@/shared/middlewares/auth.middleware'

const customerRouter = Router()

customerRouter.use(authMiddleware)

customerRouter.get('/', cartController.get.bind(cartController))
customerRouter.post('/items', cartController.addItem.bind(cartController))
customerRouter.put('/items/:variantId', cartController.updateQuantity.bind(cartController))
customerRouter.delete('/items/:variantId', cartController.removeItem.bind(cartController))
customerRouter.delete('/', cartController.clear.bind(cartController))
customerRouter.post('/merge', cartController.merge.bind(cartController))

export default { customer: customerRouter }
