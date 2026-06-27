import { Router } from 'express'
import authRoutes from '@/modules/auth/auth.routes'
import roleRoutes from '@/modules/roles/roles.routes'

const router = Router()

router.use('/api/customer', authRoutes.customer)

router.use('/api/admin/profile', authRoutes.admin)
router.use('/api/admin/customers', authRoutes.admin)
router.use('/api/admin/roles', roleRoutes.admin)
router.use('/api/admin/admin-users', roleRoutes.adminUsers)

export default router
