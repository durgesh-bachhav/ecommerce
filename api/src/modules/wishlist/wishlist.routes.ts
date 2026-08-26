import { Router } from 'express'
import wishlistController from './wishlist.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const customerRouter = Router()
const adminRouter = Router()

customerRouter.use(authMiddleware)

customerRouter.get('/', wishlistController.get.bind(wishlistController))
customerRouter.post('/items', wishlistController.addItem.bind(wishlistController))
customerRouter.delete('/items/:variantId', wishlistController.removeItem.bind(wishlistController))
customerRouter.delete('/', wishlistController.clear.bind(wishlistController))

adminRouter.use(authMiddleware)

adminRouter.get('/', requirePermission('wishlist:read'), wishlistController.adminList.bind(wishlistController))

export default { customer: customerRouter, admin: adminRouter }
