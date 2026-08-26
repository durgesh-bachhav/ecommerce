import { Router } from 'express'
import categoriesController from './categories.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const adminRouter = Router()
const customerRouter = Router()

adminRouter.get('/', authMiddleware, requirePermission('categories:read'), categoriesController.list.bind(categoriesController))
adminRouter.get('/:slug', authMiddleware, requirePermission('categories:read'), categoriesController.getBySlug.bind(categoriesController))
adminRouter.post('/', authMiddleware, requirePermission('categories:create'), categoriesController.create.bind(categoriesController))
adminRouter.put('/:slug', authMiddleware, requirePermission('categories:update'), categoriesController.update.bind(categoriesController))
adminRouter.delete('/:slug', authMiddleware, requirePermission('categories:delete'), categoriesController.remove.bind(categoriesController))

customerRouter.get('/', categoriesController.list.bind(categoriesController))
customerRouter.get('/:slug', categoriesController.getBySlug.bind(categoriesController))

export default { admin: adminRouter, customer: customerRouter }
