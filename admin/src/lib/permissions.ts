export const rolePermissions: Record<string, string[]> = {
  superAdmin: [
    'products:create', 'products:read', 'products:update', 'products:delete',
    'orders:create', 'orders:read', 'orders:update', 'orders:cancel', 'orders:delete',
    'customers:read', 'customers:update', 'customers:block',
    'categories:create', 'categories:read', 'categories:update', 'categories:delete',
    'brands:create', 'brands:read', 'brands:update', 'brands:delete',
    'inventory:create', 'inventory:read', 'inventory:update', 'inventory:delete',
    'coupons:create', 'coupons:read', 'coupons:update', 'coupons:delete',
    'shipping:create', 'shipping:read', 'shipping:update', 'shipping:delete',
    'reviews:read', 'reviews:moderate', 'reviews:delete',
    'analytics:read',
    'media:upload', 'media:delete',
    'banners:create', 'banners:read', 'banners:update', 'banners:delete',
    'settings:read', 'settings:update',
    'user:create', 'user:list', 'user:get', 'user:update', 'user:set-role', 'user:ban', 'user:delete',
    'roles:create', 'roles:read', 'roles:update', 'roles:delete',
    'wishlist:create', 'wishlist:read', 'wishlist:delete',
  ],
  admin: [
    'products:create', 'products:read', 'products:update', 'products:delete',
    'orders:create', 'orders:read', 'orders:update', 'orders:cancel',
    'customers:read', 'customers:update',
    'categories:create', 'categories:read', 'categories:update', 'categories:delete',
    'brands:create', 'brands:read', 'brands:update', 'brands:delete',
    'inventory:read', 'inventory:update',
    'coupons:create', 'coupons:read', 'coupons:update', 'coupons:delete',
    'shipping:create', 'shipping:read', 'shipping:update', 'shipping:delete',
    'reviews:read', 'reviews:moderate', 'reviews:delete',
    'analytics:read',
    'media:upload', 'media:delete',
    'banners:create', 'banners:read', 'banners:update', 'banners:delete',
    'settings:read', 'settings:update',
    'user:list', 'user:get',
    'roles:read',
    'wishlist:read',
  ],
  warehouseStaff: [
    'inventory:create', 'inventory:read', 'inventory:update', 'inventory:delete',
    'orders:read', 'orders:update',
  ],
  support: [
    'orders:read',
    'customers:read',
    'reviews:read',
    'wishlist:read',
  ],
  customer: [
    'products:read',
    'orders:create', 'orders:read',
    'wishlist:create', 'wishlist:read', 'wishlist:delete',
    'settings:read', 'settings:update',
  ],
}

export const hasPermission = (role: string | undefined, permission: string): boolean => {
  if (!role) return false
  const perms = rolePermissions[role]
  if (!perms) return false
  return perms.includes(permission)
}

export const hasAnyRole = (role: string | undefined, allowedRoles: string[]): boolean => {
  if (!role) return false
  return allowedRoles.includes(role)
}
