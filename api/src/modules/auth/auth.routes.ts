import { Router } from 'express'
import authController from './auth.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const customerRouter = Router()
const adminRouter = Router()

customerRouter.get('/profile', authMiddleware, authController.getProfile.bind(authController))
customerRouter.put('/profile', authMiddleware, authController.updateProfile.bind(authController))
customerRouter.delete('/profile', authMiddleware, authController.deleteAccount.bind(authController))

customerRouter.get('/addresses', authMiddleware, authController.listAddresses.bind(authController))
customerRouter.post('/addresses', authMiddleware, authController.createAddress.bind(authController))
customerRouter.get('/addresses/:id', authMiddleware, authController.getAddress.bind(authController))
customerRouter.put('/addresses/:id', authMiddleware, authController.updateAddress.bind(authController))
customerRouter.delete('/addresses/:id', authMiddleware, authController.deleteAddress.bind(authController))
customerRouter.put('/addresses/:id/default', authMiddleware, authController.setDefaultAddress.bind(authController))

customerRouter.get('/sessions', authMiddleware, authController.listSessions.bind(authController))
customerRouter.post('/sessions/:id/revoke', authMiddleware, authController.revokeSession.bind(authController))
customerRouter.post('/sessions/revoke-others', authMiddleware, authController.revokeOtherSessions.bind(authController))

customerRouter.get('/login-history', authMiddleware, authController.listLoginHistory.bind(authController))

adminRouter.get('/profile', authMiddleware, authController.getProfile.bind(authController))
adminRouter.put('/profile', authMiddleware, authController.updateProfile.bind(authController))

adminRouter.get('/sessions', authMiddleware, authController.listSessions.bind(authController))
adminRouter.post('/sessions/:id/revoke', authMiddleware, authController.revokeSession.bind(authController))

adminRouter.get('/customers', authMiddleware, requirePermission('customers:read'), authController.listCustomers.bind(authController))
adminRouter.get('/customers/:id', authMiddleware, requirePermission('customers:read'), authController.getCustomer.bind(authController))
adminRouter.put('/customers/:id/status', authMiddleware, requirePermission('customers:update'), authController.updateCustomerStatus.bind(authController))

export default { customer: customerRouter, admin: adminRouter }
