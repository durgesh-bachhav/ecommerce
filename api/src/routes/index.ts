import { Router } from 'express'
import authRoutes from '@/modules/auth/auth.routes'
import roleRoutes from '@/modules/roles/roles.routes'
import categoryRoutes from '@/modules/products/categories.routes'
import brandRoutes from '@/modules/products/brands.routes'
import productRoutes from '@/modules/products/products.routes'
import orderRoutes from '@/modules/orders/orders.routes'
import cartRoutes from '@/modules/cart/cart.routes'
import inventoryRoutes from '@/modules/inventory/inventory.routes'
import paymentRoutes from '@/modules/payments/payments.routes'
import wishlistRoutes from '@/modules/wishlist/wishlist.routes'
import recentlyViewedRoutes from '@/modules/recently-viewed/recently-viewed.routes'

const router = Router()

router.use('/api/customer', authRoutes.customer)

router.use('/api/admin/profile', authRoutes.admin)
router.use('/api/admin/customers', authRoutes.admin)
router.use('/api/admin/roles', roleRoutes.admin)
router.use('/api/admin/admin-users', roleRoutes.adminUsers)

router.use('/api/admin/categories', categoryRoutes.admin)
router.use('/api/admin/brands', brandRoutes.admin)
router.use('/api/admin/products', productRoutes.admin)
router.use('/api/admin/orders', orderRoutes.admin)
router.use('/api/admin/inventory', inventoryRoutes.admin)
router.use('/api/admin/wishlist', wishlistRoutes.admin)

router.use('/api/customer/products', productRoutes.customer)
router.use('/api/customer/categories', categoryRoutes.customer)
router.use('/api/customer/brands', brandRoutes.customer)
router.use('/api/customer/cart', cartRoutes.customer)
router.use('/api/customer/orders', orderRoutes.customer)
router.use('/api/customer/payments', paymentRoutes.customer)
router.use('/api/customer/wishlist', wishlistRoutes.customer)
router.use('/api/customer/recently-viewed', recentlyViewedRoutes.customer)

router.use('/api/webhooks', paymentRoutes.webhook)

export default router
