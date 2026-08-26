import Inventory from './models/Inventory'
import ProductVariant from '@/modules/products/models/ProductVariant'
import Product from '@/modules/products/models/Product'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class InventoryService {
  async list(query: {
    page?: number
    perPage?: number
    lowStock?: boolean
    search?: string
  }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const skip = (page - 1) * limit

      const filter: Record<string, any> = {}

      if (query.lowStock) {
        filter.$expr = { $lte: ['$quantity', '$lowStockThreshold'] }
      }

      if (query.search) {
        const variants = await ProductVariant.find({
          sku: { $regex: query.search, $options: 'i' },
        }).select('_id').lean()
        const variantIds = variants.map((v) => v._id)
        filter.variantId = { $in: variantIds }
      }

      const [records, total] = await Promise.all([
        Inventory.find(filter)
          .populate({
            path: 'variantId',
            populate: { path: 'productId', select: 'name slug' },
          })
          .sort({ updatedAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),
        Inventory.countDocuments(filter),
      ])

      return response.buildSuccess('Inventory fetched successfully', {
        records,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching inventory', error })
      return response.buildFailure('Failed to fetch inventory')
    }
  }

  async getByVariantId(variantId: string): Promise<ApiResponse> {
    try {
      const inventory = await Inventory.findOne({ variantId })
        .populate({
          path: 'variantId',
          populate: { path: 'productId', select: 'name slug' },
        })
        .lean()
      if (!inventory) return response.buildFailure('Inventory record not found')
      return response.buildSuccess('Inventory fetched successfully', inventory)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching inventory', error })
      return response.buildFailure('Failed to fetch inventory')
    }
  }

  async adjustStock(variantId: string, quantity: number, reason: string): Promise<ApiResponse> {
    try {
      const inventory = await Inventory.findOne({ variantId })
      if (!inventory) return response.buildFailure('Inventory record not found')

      inventory.quantity = quantity
      await inventory.save()

      return response.buildSuccess('Stock adjusted successfully', inventory)
    } catch (error) {
      response.buildLogger('error', { message: 'Error adjusting stock', error })
      return response.buildFailure('Failed to adjust stock')
    }
  }

  async getLowStock(): Promise<ApiResponse> {
    try {
      const records = await Inventory.find({
        $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
        isTracked: true,
      })
        .populate({
          path: 'variantId',
          populate: { path: 'productId', select: 'name slug' },
        })
        .sort({ quantity: 1 })
        .lean()

      return response.buildSuccess('Low stock items fetched successfully', records)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching low stock items', error })
      return response.buildFailure('Failed to fetch low stock items')
    }
  }
}

export default new InventoryService()
