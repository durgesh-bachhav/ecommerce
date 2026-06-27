import { Router } from 'express'
import rolesController from './roles.controller'
import { authMiddleware, requirePermission } from '@/shared/middlewares/auth.middleware'

const adminRouter = Router()

adminRouter.get('/', authMiddleware, requirePermission('roles:read'), rolesController.listRoles.bind(rolesController))
adminRouter.get('/permissions', authMiddleware, requirePermission('roles:read'), rolesController.listPermissions.bind(rolesController))
adminRouter.get('/:slug', authMiddleware, requirePermission('roles:read'), rolesController.getRole.bind(rolesController))

const adminUsersRouter = Router()

adminUsersRouter.get('/', authMiddleware, requirePermission('user:list'), rolesController.listAdminUsers.bind(rolesController))
adminUsersRouter.post('/', authMiddleware, requirePermission('user:create'), rolesController.createAdminUser.bind(rolesController))
adminUsersRouter.put('/:id', authMiddleware, requirePermission('user:update'), rolesController.updateAdminUser.bind(rolesController))
adminUsersRouter.post('/:id/ban', authMiddleware, requirePermission('user:ban'), rolesController.banUser.bind(rolesController))
adminUsersRouter.post('/:id/unban', authMiddleware, requirePermission('user:ban'), rolesController.unbanUser.bind(rolesController))
adminUsersRouter.post('/:id/set-password', authMiddleware, requirePermission('user:set-password'), rolesController.setUserPassword.bind(rolesController))

export default { admin: adminRouter, adminUsers: adminUsersRouter }
