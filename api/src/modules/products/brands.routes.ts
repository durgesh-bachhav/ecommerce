import { Router } from 'express'
import brandsController from './brands.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const adminRouter = Router()

adminRouter.get('/', authMiddleware, requirePermission('brands:read'), brandsController.list.bind(brandsController))
adminRouter.get('/:slug', authMiddleware, requirePermission('brands:read'), brandsController.getBySlug.bind(brandsController))
adminRouter.post('/', authMiddleware, requirePermission('brands:create'), brandsController.create.bind(brandsController))
adminRouter.put('/:slug', authMiddleware, requirePermission('brands:update'), brandsController.update.bind(brandsController))
adminRouter.delete('/:slug', authMiddleware, requirePermission('brands:delete'), brandsController.remove.bind(brandsController))

export default { admin: adminRouter }
