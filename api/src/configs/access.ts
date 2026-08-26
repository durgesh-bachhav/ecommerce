import { createAccessControl } from 'better-auth/plugins/access'

const statement = {
  roles: ['create', 'read', 'update', 'delete'],
  products: ['create', 'read', 'update', 'delete'],
  orders: ['create', 'read', 'update', 'cancel', 'delete'],
  customers: ['read', 'update', 'block'],
  categories: ['create', 'read', 'update', 'delete'],
  brands: ['create', 'read', 'update', 'delete'],
  inventory: ['create', 'read', 'update', 'delete'],
  coupons: ['create', 'read', 'update', 'delete'],
  shipping: ['create', 'read', 'update', 'delete'],
  reviews: ['read', 'moderate', 'delete'],
  analytics: ['read'],
  media: ['upload', 'delete'],
  banners: ['create', 'read', 'update', 'delete'],
  wishlist: ['create', 'read', 'delete'],
  cart: ['create', 'read', 'update', 'delete'],
  settings: ['read', 'update'],
  user: ['create', 'list', 'get', 'update', 'set-role', 'ban', 'delete', 'set-password'],
  session: ['list', 'revoke', 'delete'],
} as const

const ac = createAccessControl(statement)

export const roles = {
  superAdmin: ac.newRole({
    roles: ['create', 'read', 'update', 'delete'],
    products: ['create', 'read', 'update', 'delete'],
    orders: ['create', 'read', 'update', 'cancel', 'delete'],
    customers: ['read', 'update', 'block'],
    categories: ['create', 'read', 'update', 'delete'],
    brands: ['create', 'read', 'update', 'delete'],
    inventory: ['create', 'read', 'update', 'delete'],
    coupons: ['create', 'read', 'update', 'delete'],
    shipping: ['create', 'read', 'update', 'delete'],
    reviews: ['read', 'moderate', 'delete'],
    analytics: ['read'],
    media: ['upload', 'delete'],
    banners: ['create', 'read', 'update', 'delete'],
    wishlist: ['create', 'read', 'delete'],
    cart: ['create', 'read', 'update', 'delete'],
    settings: ['read', 'update'],
    user: ['create', 'list', 'get', 'update', 'set-role', 'ban', 'delete', 'set-password'],
    session: ['list', 'revoke', 'delete'],
  }),
  admin: ac.newRole({
    roles: ['create', 'read', 'update', 'delete'],
    products: ['create', 'read', 'update', 'delete'],
    orders: ['create', 'read', 'update', 'cancel'],
    customers: ['read', 'update'],
    categories: ['create', 'read', 'update', 'delete'],
    brands: ['create', 'read', 'update', 'delete'],
    inventory: ['read', 'update'],
    coupons: ['create', 'read', 'update', 'delete'],
    shipping: ['create', 'read', 'update', 'delete'],
    reviews: ['read', 'moderate', 'delete'],
    analytics: ['read'],
    media: ['upload', 'delete'],
    banners: ['create', 'read', 'update', 'delete'],
    wishlist: ['read'],
    settings: ['read', 'update'],
    user: ['list', 'get'],
    session: ['list'],
  }),
  warehouseStaff: ac.newRole({
    inventory: ['create', 'read', 'update', 'delete'],
    orders: ['read', 'update'],
    session: ['list'],
  }),
  support: ac.newRole({
    orders: ['read'],
    customers: ['read'],
    reviews: ['read'],
    wishlist: ['read'],
    session: ['list'],
  }),
  customer: ac.newRole({
    products: ['read'],
    orders: ['create', 'read'],
    wishlist: ['create', 'read', 'delete'],
    cart: ['create', 'read', 'update', 'delete'],
    settings: ['read', 'update'],
    session: ['list'],
  }),
}

export const roleInfo = {
  superAdmin: { name: 'Super Admin', description: 'Full system access' },
  admin: { name: 'Admin', description: 'Manages products, orders, customers, coupons' },
  warehouseStaff: { name: 'Warehouse Staff', description: 'Manages inventory and order fulfillment' },
  support: { name: 'Support', description: 'Customer support — read-only access' },
  customer: { name: 'Customer', description: 'End-user customer' },
} as const

export type RoleSlug = keyof typeof roles
