import { Router } from 'express'
import inventoryController from './inventory.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const adminRouter = Router()

adminRouter.use(authMiddleware)

adminRouter.get('/', requirePermission('inventory:read'), inventoryController.list.bind(inventoryController))
adminRouter.get('/low-stock', requirePermission('inventory:read'), inventoryController.getLowStock.bind(inventoryController))
adminRouter.get('/:variantId', requirePermission('inventory:read'), inventoryController.getByVariantId.bind(inventoryController))
adminRouter.put('/:variantId', requirePermission('inventory:update'), inventoryController.adjustStock.bind(inventoryController))

export default { admin: adminRouter }
