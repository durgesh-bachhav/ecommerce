import slugify from '@/shared/utils/slug'
import Brand from './models/Brand'
import Product from './models/Product'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class BrandsService {
  async list(): Promise<ApiResponse> {
    try {
      const brands = await Brand.find({ status: 'active' }).sort({ name: 1 }).lean()
      return response.buildSuccess('Brands fetched successfully', brands)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching brands', error })
      return response.buildFailure('Failed to fetch brands')
    }
  }

  async getBySlug(slug: string): Promise<ApiResponse> {
    try {
      const brand = await Brand.findOne({ slug }).lean()
      if (!brand) return response.buildFailure('Brand not found')
      return response.buildSuccess('Brand fetched successfully', brand)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching brand', error })
      return response.buildFailure('Failed to fetch brand')
    }
  }

  async create(data: {
    name: string
    slug?: string
    logo?: string
    description?: string
    website?: string
  }): Promise<ApiResponse> {
    try {
      const slug = data.slug || slugify(data.name)

      const existing = await Brand.findOne({ slug })
      if (existing) return response.buildFailure('A brand with this slug already exists')

      const brand = await Brand.create({ ...data, slug })
      return response.buildSuccess('Brand created successfully', brand)
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error creating brand', error })
      if (error?.code === 11000) return response.buildFailure('A brand with this slug already exists')
      return response.buildFailure('Failed to create brand')
    }
  }

  async update(slug: string, data: {
    name?: string
    slug?: string
    logo?: string
    description?: string
    website?: string
    status?: 'active' | 'inactive'
  }): Promise<ApiResponse> {
    try {
      const brand = await Brand.findOne({ slug })
      if (!brand) return response.buildFailure('Brand not found')

      if (data.slug && data.slug !== slug) {
        const existing = await Brand.findOne({ slug: data.slug })
        if (existing) return response.buildFailure('A brand with this slug already exists')
      }

      const updated = await Brand.findOneAndUpdate({ slug }, data, { new: true })
      return response.buildSuccess('Brand updated successfully', updated)
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error updating brand', error })
      if (error?.code === 11000) return response.buildFailure('A brand with this slug already exists')
      return response.buildFailure('Failed to update brand')
    }
  }

  async remove(slug: string): Promise<ApiResponse> {
    try {
      const brand = await Brand.findOne({ slug })
      if (!brand) return response.buildFailure('Brand not found')

      const products = await Product.countDocuments({ brandId: brand._id, status: { $ne: 'archived' } })
      if (products > 0) return response.buildFailure('Cannot delete brand with active products')

      await Brand.findByIdAndUpdate(brand._id, { status: 'inactive' })
      return response.buildSuccess('Brand deleted successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error deleting brand', error })
      return response.buildFailure('Failed to delete brand')
    }
  }
}

export default new BrandsService()
