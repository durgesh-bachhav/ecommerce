import slugify from '@/shared/utils/slug'
import Category from './models/Category'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class CategoriesService {
  async list(): Promise<ApiResponse> {
    try {
      const categories = await Category.find({ status: 'active' }).sort({ sortOrder: 1, name: 1 }).lean()
      return response.buildSuccess('Categories fetched successfully', categories)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching categories', error })
      return response.buildFailure('Failed to fetch categories')
    }
  }

  async getBySlug(slug: string): Promise<ApiResponse> {
    try {
      const category = await Category.findOne({ slug }).lean()
      if (!category) return response.buildFailure('Category not found')
      return response.buildSuccess('Category fetched successfully', category)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching category', error })
      return response.buildFailure('Failed to fetch category')
    }
  }

  async create(data: {
    name: string
    slug?: string
    description?: string
    parentId?: string
    image?: string
    sortOrder?: number
    isFeatured?: boolean
    seo?: { metaTitle?: string; metaDescription?: string }
  }): Promise<ApiResponse> {
    try {
      const slug = data.slug || slugify(data.name)

      const existing = await Category.findOne({ slug })
      if (existing) return response.buildFailure('A category with this slug already exists')

      let level = 0
      let path: string[] = []

      if (data.parentId) {
        const parent = await Category.findById(data.parentId)
        if (!parent) return response.buildFailure('Parent category not found')
        level = parent.level + 1
        if (level > 3) return response.buildFailure('Maximum category depth is 3 levels')
        path = [...parent.path.map((p) => p.toString()), data.parentId]
      }

      const category = await Category.create({ ...data, slug, level, path })
      return response.buildSuccess('Category created successfully', category)
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error creating category', error })
      if (error?.code === 11000) return response.buildFailure('A category with this slug already exists')
      return response.buildFailure('Failed to create category')
    }
  }

  async update(slug: string, data: {
    name?: string
    slug?: string
    description?: string
    parentId?: string | null
    image?: string
    sortOrder?: number
    isFeatured?: boolean
    status?: 'active' | 'inactive'
    seo?: { metaTitle?: string; metaDescription?: string }
  }): Promise<ApiResponse> {
    try {
      const category = await Category.findOne({ slug })
      if (!category) return response.buildFailure('Category not found')

      if (data.slug && data.slug !== slug) {
        const existing = await Category.findOne({ slug: data.slug })
        if (existing) return response.buildFailure('A category with this slug already exists')
      }

      if (data.parentId !== undefined) {
        if (data.parentId === null) {
          data.parentId = null as any
          let level = 0
          let path: string[] = []
          Object.assign(data, { level, path })
        } else if (data.parentId !== category.parentId?.toString()) {
          const parent = await Category.findById(data.parentId)
          if (!parent) return response.buildFailure('Parent category not found')
          if (parent._id.toString() === category._id.toString()) return response.buildFailure('Category cannot be its own parent')
          let level = parent.level + 1
          if (level > 3) return response.buildFailure('Maximum category depth is 3 levels')
          let path = [...parent.path.map((p) => p.toString()), data.parentId]
          Object.assign(data, { level, path })
        }
      }

      const updated = await Category.findOneAndUpdate({ slug }, data, { new: true })
      return response.buildSuccess('Category updated successfully', updated)
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error updating category', error })
      if (error?.code === 11000) return response.buildFailure('A category with this slug already exists')
      return response.buildFailure('Failed to update category')
    }
  }

  async remove(slug: string): Promise<ApiResponse> {
    try {
      const category = await Category.findOne({ slug })
      if (!category) return response.buildFailure('Category not found')

      const children = await Category.countDocuments({ parentId: category._id, status: 'active' })
      if (children > 0) return response.buildFailure('Cannot delete category with active subcategories')

      await Category.findByIdAndUpdate(category._id, { status: 'inactive' })
      return response.buildSuccess('Category deleted successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error deleting category', error })
      return response.buildFailure('Failed to delete category')
    }
  }
}

export default new CategoriesService()
