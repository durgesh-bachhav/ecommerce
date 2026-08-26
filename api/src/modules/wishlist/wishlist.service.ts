import Wishlist from './models/Wishlist'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class WishlistService {
  private async getOrCreate(userId: string) {
    let wishlist = await Wishlist.findOne({ userId })
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId, items: [] })
    }
    return wishlist
  }

  async get(userId: string): Promise<ApiResponse> {
    try {
      const wishlist = await this.getOrCreate(userId)
      return response.buildSuccess('Wishlist fetched successfully', wishlist)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching wishlist', error })
      return response.buildFailure('Failed to fetch wishlist')
    }
  }

  async addItem(userId: string, variantId: string, productId: string): Promise<ApiResponse> {
    try {
      const wishlist = await this.getOrCreate(userId)

      const exists = wishlist.items.some((item: any) => item.variantId.toString() === variantId)
      if (!exists) {
        wishlist.items.push({ variantId: variantId as any, productId: productId as any, addedAt: new Date() })
        await wishlist.save()
      }

      return response.buildSuccess('Item added to wishlist', wishlist)
    } catch (error) {
      response.buildLogger('error', { message: 'Error adding to wishlist', error })
      return response.buildFailure('Failed to add item to wishlist')
    }
  }

  async removeItem(userId: string, variantId: string): Promise<ApiResponse> {
    try {
      const wishlist = await this.getOrCreate(userId)
      wishlist.items = wishlist.items.filter((item: any) => item.variantId.toString() !== variantId)
      await wishlist.save()

      return response.buildSuccess('Item removed from wishlist', wishlist)
    } catch (error) {
      response.buildLogger('error', { message: 'Error removing from wishlist', error })
      return response.buildFailure('Failed to remove item from wishlist')
    }
  }

  async clear(userId: string): Promise<ApiResponse> {
    try {
      const wishlist = await this.getOrCreate(userId)
      wishlist.items = []
      await wishlist.save()

      return response.buildSuccess('Wishlist cleared', wishlist)
    } catch (error) {
      response.buildLogger('error', { message: 'Error clearing wishlist', error })
      return response.buildFailure('Failed to clear wishlist')
    }
  }

  async adminList(query: { page?: number; perPage?: number }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const skip = (page - 1) * limit

      const [wishlists, total] = await Promise.all([
        Wishlist.find()
          .populate('userId', 'firstName lastName email')
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Wishlist.countDocuments(),
      ])

      return response.buildSuccess('Wishlists fetched successfully', {
        records: wishlists,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching wishlists', error })
      return response.buildFailure('Failed to fetch wishlists')
    }
  }
}

export default new WishlistService()
