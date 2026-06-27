import type { IncomingHttpHeaders } from 'node:http'
import { fromNodeHeaders } from 'better-auth/node'
import Address from './models/Address'
import LoginHistory from './models/LoginHistory'
import response from '@/shared/utils/response'
import { auth } from '@/configs/better-auth'
import type { ApiResponse } from '@/shared/utils/response'
import type { Request } from 'express'

class AuthService {
  async getProfile(headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(headers) })
      if (!session) return response.buildFailure('Unauthorized', 401)
      return response.buildSuccess('Profile fetched successfully', session.user)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching profile', error })
      return response.buildFailure('Failed to fetch profile')
    }
  }

  async updateProfile(headers: IncomingHttpHeaders, data: { firstName?: string; lastName?: string; mobile?: string }): Promise<ApiResponse> {
    try {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(headers) })
      if (!session) return response.buildFailure('Unauthorized', 401)
      await auth.api.updateUser({
        headers: fromNodeHeaders(headers),
        body: { id: session.user.id, ...data },
      })
      return response.buildSuccess('Profile updated successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating profile', error })
      return response.buildFailure('Failed to update profile')
    }
  }

  async softDeleteAccount(headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(headers) })
      if (!session) return response.buildFailure('Unauthorized', 401)
      await auth.api.updateUser({
        headers: fromNodeHeaders(headers),
        body: { id: session.user.id, status: 'blocked' },
      })
      return response.buildSuccess('Account deletion requested. Your account has been deactivated.')
    } catch (error) {
      response.buildLogger('error', { message: 'Error deleting account', error })
      return response.buildFailure('Failed to delete account')
    }
  }

  async listAddresses(userId: string): Promise<ApiResponse> {
    try {
      const addresses = await Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 }).lean()
      return response.buildSuccess('Addresses fetched successfully', addresses)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching addresses', error })
      return response.buildFailure('Failed to fetch addresses')
    }
  }

  async getAddress(userId: string, addressId: string): Promise<ApiResponse> {
    try {
      const address = await Address.findOne({ _id: addressId, userId }).lean()
      if (!address) return response.buildFailure('Address not found')
      return response.buildSuccess('Address fetched successfully', address)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching address', error })
      return response.buildFailure('Failed to fetch address')
    }
  }

  async createAddress(userId: string, data: any): Promise<ApiResponse> {
    try {
      if (data.isDefault) {
        await Address.updateMany({ userId }, { isDefault: false })
      }
      const address = await Address.create({ ...data, userId })
      return response.buildSuccess('Address created successfully', address)
    } catch (error) {
      response.buildLogger('error', { message: 'Error creating address', error })
      return response.buildFailure('Failed to create address')
    }
  }

  async updateAddress(userId: string, addressId: string, data: any): Promise<ApiResponse> {
    try {
      const address = await Address.findOne({ _id: addressId, userId })
      if (!address) return response.buildFailure('Address not found')

      if (data.isDefault) {
        await Address.updateMany({ userId, _id: { $ne: addressId } }, { isDefault: false })
      }

      Object.assign(address, data)
      await address.save()

      return response.buildSuccess('Address updated successfully', address)
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating address', error })
      return response.buildFailure('Failed to update address')
    }
  }

  async deleteAddress(userId: string, addressId: string): Promise<ApiResponse> {
    try {
      const address = await Address.findOneAndDelete({ _id: addressId, userId })
      if (!address) return response.buildFailure('Address not found')
      return response.buildSuccess('Address deleted successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error deleting address', error })
      return response.buildFailure('Failed to delete address')
    }
  }

  async setDefaultAddress(userId: string, addressId: string): Promise<ApiResponse> {
    try {
      const address = await Address.findOne({ _id: addressId, userId })
      if (!address) return response.buildFailure('Address not found')

      await Address.updateMany({ userId }, { isDefault: false })
      address.isDefault = true
      await address.save()

      return response.buildSuccess('Default address updated successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error setting default address', error })
      return response.buildFailure('Failed to set default address')
    }
  }

  async listSessions(headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      const sessions = await auth.api.listSessions({
        headers: fromNodeHeaders(headers),
      })
      return response.buildSuccess('Sessions fetched successfully', sessions)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching sessions', error })
      return response.buildFailure('Failed to fetch sessions')
    }
  }

  async revokeSession(headers: IncomingHttpHeaders, sessionId: string): Promise<ApiResponse> {
    try {
      await auth.api.revokeSession({
        headers: fromNodeHeaders(headers),
        body: { token: sessionId },
      })
      return response.buildSuccess('Session revoked successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error revoking session', error })
      return response.buildFailure('Failed to revoke session')
    }
  }

  async revokeOtherSessions(headers: IncomingHttpHeaders): Promise<ApiResponse> {
    try {
      await auth.api.revokeOtherSessions({
        headers: fromNodeHeaders(headers),
      })
      return response.buildSuccess('Other sessions revoked successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error revoking sessions', error })
      return response.buildFailure('Failed to revoke sessions')
    }
  }

  async listLoginHistory(userId: string, query: { page: number; perPage: number }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const skip = (page - 1) * limit

      const [records, total] = await Promise.all([
        LoginHistory.find({ userId }).sort({ loginAt: -1 }).skip(skip).limit(limit).lean(),
        LoginHistory.countDocuments({ userId }),
      ])

      return response.buildSuccess('Login history fetched successfully', {
        records,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching login history', error })
      return response.buildFailure('Failed to fetch login history')
    }
  }

  async listCustomers(query: { page: number; perPage: number }, req: Request): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const offset = (page - 1) * limit

      const { users, total } = await auth.api.listUsers({
        headers: fromNodeHeaders(req.headers),
        query: {
          limit: limit.toString(),
          offset: offset.toString(),
          sortBy: 'createdAt',
          sortDirection: 'desc',
          filterField: 'role',
          filterValue: 'customer',
          filterOperator: 'eq',
        },
      })

      return response.buildSuccess('Customers fetched successfully', {
        records: users,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching customers', error })
      return response.buildFailure('Failed to fetch customers')
    }
  }

  async getCustomer(headers: IncomingHttpHeaders, id: string): Promise<ApiResponse> {
    try {
      const user = await auth.api.getUser({
        headers: fromNodeHeaders(headers),
        body: { id },
      })
      if (!user) return response.buildFailure('Customer not found', 404)
      return response.buildSuccess('Customer fetched successfully', user)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching customer', error })
      return response.buildFailure('Failed to fetch customer')
    }
  }

  async updateCustomerStatus(headers: IncomingHttpHeaders, id: string, status: string): Promise<ApiResponse> {
    try {
      await auth.api.updateUser({
        headers: fromNodeHeaders(headers),
        body: { id, status },
      })
      return response.buildSuccess('Customer status updated successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating customer status', error })
      return response.buildFailure('Failed to update customer status')
    }
  }
}

export default new AuthService()
