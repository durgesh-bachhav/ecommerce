import { Router } from 'express'
import ordersController from './orders.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const customerRouter = Router()
const adminRouter = Router()

customerRouter.use(authMiddleware)

customerRouter.post('/', ordersController.create.bind(ordersController))
customerRouter.get('/', ordersController.list.bind(ordersController))
customerRouter.get('/:id', ordersController.getById.bind(ordersController))
customerRouter.post('/:id/cancel', ordersController.cancel.bind(ordersController))

adminRouter.use(authMiddleware)

adminRouter.get('/', requirePermission('orders:read'), ordersController.adminList.bind(ordersController))
adminRouter.get('/:id', requirePermission('orders:read'), ordersController.adminGetById.bind(ordersController))
adminRouter.put('/:id/status', requirePermission('orders:update'), ordersController.updateStatus.bind(ordersController))
adminRouter.put('/:id/tracking', requirePermission('orders:update'), ordersController.updateTracking.bind(ordersController))
adminRouter.post('/:id/refund', requirePermission('orders:update'), ordersController.processRefund.bind(ordersController))
adminRouter.post('/:id/cancel', requirePermission('orders:update'), ordersController.adminCancel.bind(ordersController))
adminRouter.put('/:id/notes', requirePermission('orders:update'), ordersController.updateNotes.bind(ordersController))

export default { customer: customerRouter, admin: adminRouter }
