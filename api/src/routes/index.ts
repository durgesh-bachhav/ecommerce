import { Router } from 'express'
import authRoutes from '@/modules/auth/auth.routes'
import roleRoutes from '@/modules/roles/roles.routes'
import categoryRoutes from '@/modules/products/categories.routes'
import brandRoutes from '@/modules/products/brands.routes'
import productRoutes from '@/modules/products/products.routes'

const router = Router()

router.use('/api/customer', authRoutes.customer)

router.use('/api/admin/profile', authRoutes.admin)
router.use('/api/admin/customers', authRoutes.admin)
router.use('/api/admin/roles', roleRoutes.admin)
router.use('/api/admin/admin-users', roleRoutes.adminUsers)
router.use('/api/admin/categories', categoryRoutes.admin)
router.use('/api/admin/brands', brandRoutes.admin)
router.use('/api/admin/products', productRoutes.admin)

export default router
