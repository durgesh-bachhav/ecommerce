import { Router } from 'express'
import productsController from './products.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const adminRouter = Router()
const customerRouter = Router()

adminRouter.get('/', authMiddleware, requirePermission('products:read'), productsController.list.bind(productsController))
adminRouter.get('/:slug', authMiddleware, requirePermission('products:read'), productsController.getBySlug.bind(productsController))
adminRouter.post('/', authMiddleware, requirePermission('products:create'), productsController.create.bind(productsController))
adminRouter.put('/:slug', authMiddleware, requirePermission('products:update'), productsController.update.bind(productsController))
adminRouter.delete('/:slug', authMiddleware, requirePermission('products:delete'), productsController.remove.bind(productsController))

adminRouter.get('/:slug/options', authMiddleware, requirePermission('products:read'), productsController.listOptions.bind(productsController))
adminRouter.post('/:slug/options', authMiddleware, requirePermission('products:update'), productsController.createOption.bind(productsController))
adminRouter.put('/:slug/options/:optionId', authMiddleware, requirePermission('products:update'), productsController.updateOption.bind(productsController))
adminRouter.delete('/:slug/options/:optionId', authMiddleware, requirePermission('products:update'), productsController.removeOption.bind(productsController))

adminRouter.get('/:slug/variants', authMiddleware, requirePermission('products:read'), productsController.listVariants.bind(productsController))
adminRouter.post('/:slug/variants', authMiddleware, requirePermission('products:update'), productsController.createVariant.bind(productsController))
adminRouter.put('/:slug/variants/:variantId', authMiddleware, requirePermission('products:update'), productsController.updateVariant.bind(productsController))
adminRouter.delete('/:slug/variants/:variantId', authMiddleware, requirePermission('products:update'), productsController.removeVariant.bind(productsController))

adminRouter.get('/:slug/media', authMiddleware, requirePermission('products:read'), productsController.listMedia.bind(productsController))
adminRouter.post('/:slug/media', authMiddleware, requirePermission('products:update'), productsController.createMedia.bind(productsController))
adminRouter.put('/:slug/media/:mediaId', authMiddleware, requirePermission('products:update'), productsController.updateMedia.bind(productsController))
adminRouter.delete('/:slug/media/:mediaId', authMiddleware, requirePermission('products:update'), productsController.removeMedia.bind(productsController))

customerRouter.get('/', productsController.listPublished.bind(productsController))
customerRouter.get('/:slug', productsController.getPublishedBySlug.bind(productsController))
customerRouter.get('/:slug/related', productsController.getRelated.bind(productsController))

export default { admin: adminRouter, customer: customerRouter }
