import RecentlyViewed from './models/RecentlyViewed'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class RecentlyViewedService {
  async record(userId: string | undefined, sessionId: string | undefined, productId: string): Promise<ApiResponse> {
    try {
      const filter: Record<string, any> = { productId }
      if (userId) {
        filter.userId = userId
      } else if (sessionId) {
        filter.sessionId = sessionId
      } else {
        return response.buildFailure('userId or sessionId required')
      }

      await RecentlyViewed.findOneAndUpdate(
        filter,
        { $set: { viewedAt: new Date() } },
        { upsert: true }
      )

      return response.buildSuccess('View recorded')
    } catch (error) {
      response.buildLogger('error', { message: 'Error recording view', error })
      return response.buildFailure('Failed to record view')
    }
  }

  async get(userId?: string, sessionId?: string): Promise<ApiResponse> {
    try {
      const filter: Record<string, any> = {}
      if (userId) {
        filter.userId = userId
      } else if (sessionId) {
        filter.sessionId = sessionId
      } else {
        return response.buildSuccess('Recently viewed fetched successfully', [])
      }

      const records = await RecentlyViewed.find(filter)
        .populate('productId', 'name slug')
        .sort({ viewedAt: -1 })
        .limit(20)
        .lean()

      return response.buildSuccess('Recently viewed fetched successfully', records)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching recently viewed', error })
      return response.buildFailure('Failed to fetch recently viewed')
    }
  }
}

export default new RecentlyViewedService()
