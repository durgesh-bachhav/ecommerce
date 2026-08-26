import { Router } from 'express'
import recentlyViewedController from './recently-viewed.controller'
import { optionalAuth } from '@/shared/middlewares/auth.middleware'

const customerRouter = Router()

customerRouter.post('/', optionalAuth, recentlyViewedController.record.bind(recentlyViewedController))
customerRouter.get('/', optionalAuth, recentlyViewedController.get.bind(recentlyViewedController))

export default { customer: customerRouter }
