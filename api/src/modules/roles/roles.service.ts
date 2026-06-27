import type { IncomingHttpHeaders } from 'node:http'
import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '@/configs/better-auth'
import { roles, roleInfo, type RoleSlug } from '@/configs/access'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

const roleSlugs = Object.keys(roles) as RoleSlug[]

class RolesService {
  async listRoles(): Promise<ApiResponse> {
    try {
      const list = roleSlugs.map((slug) => ({
        slug,
        name: roleInfo[slug].name,
        description: roleInfo[slug].description,
      }))
      return response.buildSuccess('Roles fetched successfully', list)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching roles', error })
      return response.buildFailure('Failed to fetch roles')
    }
  }

  async getRole(slug: string): Promise<ApiResponse> {
    try {
      if (!roleSlugs.includes(slug as RoleSlug)) {
        return response.buildFailure('Role not found')
      }
      const info = roleInfo[slug as RoleSlug]
      const permissions = roles[slug as RoleSlug].statements
      return response.buildSuccess('Role fetched successfully', { slug, ...info, permissions })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching role', error })
      return response.buildFailure('Failed to fetch role')
    }
  }

  async listPermissions(): Promise<ApiResponse> {
    try {
      const { defaultStatements } = await import('better-auth/plugins/access')
      const { defaultStatements: adminDefaultStatements } = await import('better-auth/plugins/admin/access')
      const permissions = { ...defaultStatements, ...adminDefaultStatements }
      return response.buildSuccess('Permissions fetched successfully', permissions)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching permissions', error })
      return response.buildFailure('Failed to fetch permissions')
    }
  }

  async listAdminUsers(query: { page: number; perPage: number }, headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const offset = (page - 1) * limit

      const { users, total } = await auth.api.listUsers({
        headers: fromNodeHeaders(headers),
        query: {
          limit: limit.toString(),
          offset: offset.toString(),
          sortBy: 'createdAt',
          sortDirection: 'desc',
        },
      })

      const records = users.map((user: any) => ({
        ...user,
        roles: [{ slug: user.role, name: roleInfo[user.role as RoleSlug]?.name || user.role }],
      }))

      return response.buildSuccess('Admin users fetched successfully', {
        records,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching admin users', error })
      return response.buildFailure('Failed to fetch admin users')
    }
  }

  async createAdminUser(data: { email: string; password: string; role: string }, headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      if (!roleSlugs.includes(data.role as RoleSlug)) {
        return response.buildFailure('Invalid role')
      }

      const newUser = await auth.api.createUser({
        headers: fromNodeHeaders(headers),
        body: {
          email: data.email,
          password: data.password,
          name: data.email.split('@')[0],
          role: data.role,
        },
      })

      const { sendWelcomeEmail } = await import('@/shared/email/transport')
      await sendWelcomeEmail(data.email, data.password).catch(() => {})

      return response.buildSuccess('Admin user created successfully', {
        id: newUser.user.id,
        email: data.email,
        role: data.role,
      })
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error creating admin user', error })
      if (error?.body?.code === 'USER_ALREADY_EXISTS') {
        return response.buildFailure('A user with this email already exists')
      }
      return response.buildFailure('Failed to create admin user')
    }
  }

  async updateAdminUser(id: string, data: { role?: string; status?: string }, headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      if (data.role) {
        if (!roleSlugs.includes(data.role as RoleSlug)) {
          return response.buildFailure('Invalid role')
        }
        await auth.api.setRole({
          headers: fromNodeHeaders(headers),
          body: { userId: id, role: data.role },
        })
      }

      return response.buildSuccess('Admin user updated successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating admin user', error })
      return response.buildFailure('Failed to update admin user')
    }
  }

  async banUser(id: string, headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      await auth.api.banUser({
        headers: fromNodeHeaders(headers),
        body: { userId: id },
      })
      return response.buildSuccess('User banned successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error banning user', error })
      return response.buildFailure('Failed to ban user')
    }
  }

  async unbanUser(id: string, headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      await auth.api.unbanUser({
        headers: fromNodeHeaders(headers),
        body: { userId: id },
      })
      return response.buildSuccess('User unbanned successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error unbanning user', error })
      return response.buildFailure('Failed to unban user')
    }
  }

  async setUserPassword(id: string, newPassword: string, headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      await auth.api.setUserPassword({
        headers: fromNodeHeaders(headers),
        body: { userId: id, newPassword },
      })
      return response.buildSuccess('Password set successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error setting password', error })
      return response.buildFailure('Failed to set password')
    }
  }
}

export default new RolesService()
