import slugify from '@/shared/utils/slug'
import Product from './models/Product'
import ProductCategory from './models/ProductCategory'
import ProductOption from './models/ProductOption'
import ProductOptionValue from './models/ProductOptionValue'
import ProductVariant from './models/ProductVariant'
import ProductMedia from './models/ProductMedia'
import Brand from './models/Brand'
import Inventory from '@/modules/inventory/models/Inventory'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class ProductsService {
  async listPublished(query: {
    page?: number
    perPage?: number
    categoryId?: string
    brandId?: string
    search?: string
    minPrice?: number
    maxPrice?: number
    sort?: string
  }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 12)
      const skip = (page - 1) * limit

      const filter: Record<string, any> = { status: 'published' }

      if (query.brandId) filter.brandId = query.brandId
      if (query.search) filter.$text = { $search: query.search }

      if (query.categoryId) {
        const productIds = await ProductCategory.find({ categoryId: query.categoryId }).distinct('productId')
        filter._id = { $in: productIds }
      }

      if (query.minPrice || query.maxPrice) {
        const variantFilter: Record<string, any> = { status: 'active' }
        if (query.minPrice) variantFilter.price = { $gte: query.minPrice }
        if (query.maxPrice) variantFilter.price = { ...variantFilter.price, $lte: query.maxPrice }
        const matchingVariants = await ProductVariant.find(variantFilter).distinct('productId')
        filter._id = { $in: matchingVariants }
      }

      let sortOption: Record<string, any> = { createdAt: -1 }
      if (query.sort === 'price_asc') sortOption = { defaultPrice: 1 }
      else if (query.sort === 'price_desc') sortOption = { defaultPrice: -1 }
      else if (query.sort === 'name_asc') sortOption = { name: 1 }
      else if (query.sort === 'name_desc') sortOption = { name: -1 }
      else if (query.sort === 'newest') sortOption = { createdAt: -1 }

      const [products, total] = await Promise.all([
        Product.find(filter)
          .populate('brandId', 'name slug logo')
          .lean(),
        Product.countDocuments(filter),
      ])

      const records = await Promise.all(
        products.map(async (p) => {
          const categories = await ProductCategory.find({ productId: p._id })
            .populate('categoryId', 'name slug')
            .lean()
          const variants = await ProductVariant.find({ productId: p._id, status: 'active' }).lean()
          const primaryMedia = await ProductMedia.findOne({ productId: p._id, isPrimary: true }).lean()
          return {
            ...p,
            categories: categories.map((c) => (c.categoryId as any)),
            variantCount: variants.length,
            defaultPrice: variants.find((v) => v.isDefault)?.price || variants[0]?.price,
            comparePrice: variants.find((v) => v.isDefault)?.comparePrice || variants[0]?.comparePrice,
            thumbnail: primaryMedia?.url || null,
          }
        })
      )

      records.sort((a: any, b: any) => {
        if (query.sort === 'price_asc') return (a.defaultPrice || 0) - (b.defaultPrice || 0)
        if (query.sort === 'price_desc') return (b.defaultPrice || 0) - (a.defaultPrice || 0)
        if (query.sort === 'name_asc') return (a.name || '').localeCompare(b.name || '')
        if (query.sort === 'name_desc') return (b.name || '').localeCompare(a.name || '')
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

      return response.buildSuccess('Products fetched successfully', {
        records,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching products', error })
      return response.buildFailure('Failed to fetch products')
    }
  }

  async getRelated(slug: string, limit = 4): Promise<ApiResponse> {
    try {
      const product = await Product.findOne({ slug }).lean()
      if (!product) return response.buildFailure('Product not found')

      const categories = await ProductCategory.find({ productId: product._id }).distinct('categoryId')

      const relatedProducts = await ProductCategory.aggregate([
        { $match: { categoryId: { $in: categories }, productId: { $ne: product._id } } },
        { $group: { _id: '$productId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: limit },
      ])

      const ids = relatedProducts.map((r) => r._id)
      const products = await Product.find({ _id: { $in: ids }, status: 'published' })
        .populate('brandId', 'name slug logo')
        .lean()

      const records = await Promise.all(
        products.map(async (p) => {
          const variants = await ProductVariant.find({ productId: p._id, status: 'active' }).lean()
          const primaryMedia = await ProductMedia.findOne({ productId: p._id, isPrimary: true }).lean()
          return {
            ...p,
            defaultPrice: variants.find((v) => v.isDefault)?.price || variants[0]?.price,
            thumbnail: primaryMedia?.url || null,
          }
        })
      )

      return response.buildSuccess('Related products fetched successfully', records)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching related products', error })
      return response.buildFailure('Failed to fetch related products')
    }
  }

  async getPublishedBySlug(slug: string): Promise<ApiResponse> {
    try {
      const product = await Product.findOne({ slug, status: 'published' }).populate('brandId', 'name slug logo').lean()
      if (!product) return response.buildFailure('Product not found')

      const [categories, options, variants, media] = await Promise.all([
        ProductCategory.find({ productId: product._id }).populate('categoryId', 'name slug').lean(),
        ProductOption.find({ productId: product._id }).sort({ position: 1 }).lean(),
        ProductVariant.find({ productId: product._id, status: 'active' }).lean(),
        ProductMedia.find({ productId: product._id }).sort({ sortOrder: 1 }).lean(),
      ])

      const optionsWithValues = await Promise.all(
        options.map(async (opt) => {
          const values = await ProductOptionValue.find({ optionId: opt._id }).sort({ position: 1 }).lean()
          return { ...opt, values }
        })
      )

      const variantsWithStock = await Promise.all(
        variants.map(async (v) => {
          const inventory = await Inventory.findOne({ variantId: v._id }).lean()
          return {
            ...v,
            stock: inventory ? inventory.quantity : 0,
            lowStockThreshold: inventory?.lowStockThreshold || 5,
          }
        })
      )

      return response.buildSuccess('Product fetched successfully', {
        ...product,
        categories: categories.map((c) => (c.categoryId as any)),
        options: optionsWithValues,
        variants: variantsWithStock,
        media,
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching product', error })
      return response.buildFailure('Failed to fetch product')
    }
  }

  async list(query: {
    page?: number
    perPage?: number
    status?: string
    brandId?: string
    categoryId?: string
    search?: string
  }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const skip = (page - 1) * limit

      const filter: Record<string, any> = {}

      if (query.status) filter.status = query.status
      if (query.brandId) filter.brandId = query.brandId
      if (query.search) filter.$text = { $search: query.search }

      if (query.categoryId) {
        const productIds = await ProductCategory.find({ categoryId: query.categoryId }).distinct('productId')
        filter._id = { $in: productIds }
      }

      const [products, total] = await Promise.all([
        Product.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .populate('brandId', 'name slug logo')
          .lean(),
        Product.countDocuments(filter),
      ])

      const records = await Promise.all(
        products.map(async (p) => {
          const categories = await ProductCategory.find({ productId: p._id })
            .populate('categoryId', 'name slug')
            .lean()
          const variants = await ProductVariant.find({ productId: p._id }).lean()
          return {
            ...p,
            categories: categories.map((c) => (c.categoryId as any)),
            variantCount: variants.length,
            defaultPrice: variants.find((v) => v.isDefault)?.price || variants[0]?.price,
          }
        })
      )

      return response.buildSuccess('Products fetched successfully', {
        records,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching products', error })
      return response.buildFailure('Failed to fetch products')
    }
  }

  async getBySlug(slug: string): Promise<ApiResponse> {
    try {
      const product = await Product.findOne({ slug }).populate('brandId', 'name slug logo').lean()
      if (!product) return response.buildFailure('Product not found')

      const [categories, options, variants, media] = await Promise.all([
        ProductCategory.find({ productId: product._id }).populate('categoryId', 'name slug').lean(),
        ProductOption.find({ productId: product._id }).sort({ position: 1 }).lean(),
        ProductVariant.find({ productId: product._id }).lean(),
        ProductMedia.find({ productId: product._id }).sort({ sortOrder: 1 }).lean(),
      ])

      const optionsWithValues = await Promise.all(
        options.map(async (opt) => {
          const values = await ProductOptionValue.find({ optionId: opt._id }).sort({ position: 1 }).lean()
          return { ...opt, values }
        })
      )

      return response.buildSuccess('Product fetched successfully', {
        ...product,
        categories: categories.map((c) => (c.categoryId as any)),
        options: optionsWithValues,
        variants,
        media,
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching product', error })
      return response.buildFailure('Failed to fetch product')
    }
  }

  async create(data: {
    name: string
    slug?: string
    brandId?: string
    shortDescription?: string
    description?: string
    specifications?: { key: string; value: string }[]
    tags?: string[]
    status?: string
    categoryIds?: string[]
  }): Promise<ApiResponse> {
    try {
      const slug = data.slug || slugify(data.name)

      const existing = await Product.findOne({ slug })
      if (existing) return response.buildFailure('A product with this slug already exists')

      const product = await Product.create({
        name: data.name,
        slug,
        brandId: data.brandId || undefined,
        shortDescription: data.shortDescription,
        description: data.description,
        specifications: data.specifications || [],
        tags: data.tags || [],
        status: data.status || 'draft',
        publishedAt: data.status === 'published' ? new Date() : undefined,
      })

      if (data.categoryIds?.length) {
        const categoryDocs = data.categoryIds.map((categoryId, i) => ({
          productId: product._id,
          categoryId,
          isPrimary: i === 0,
        }))
        await ProductCategory.insertMany(categoryDocs)
      }

      return response.buildSuccess('Product created successfully', product)
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error creating product', error })
      if (error?.code === 11000) return response.buildFailure('A product with this slug already exists')
      return response.buildFailure('Failed to create product')
    }
  }

  async update(
    slug: string,
    data: {
      name?: string
      slug?: string
      brandId?: string | null
      shortDescription?: string
      description?: string
      specifications?: { key: string; value: string }[]
      tags?: string[]
      status?: string
      categoryIds?: string[]
    }
  ): Promise<ApiResponse> {
    try {
      const product = await Product.findOne({ slug })
      if (!product) return response.buildFailure('Product not found')

      if (data.slug && data.slug !== slug) {
        const existing = await Product.findOne({ slug: data.slug })
        if (existing) return response.buildFailure('A product with this slug already exists')
      }

      const updateData: Record<string, any> = { ...data }
      if (updateData.brandId === null || updateData.brandId === '') {
        updateData.brandId = null
      }
      if (data.status === 'published' && product.status !== 'published') {
        updateData.publishedAt = new Date()
      }

      const updated = await Product.findOneAndUpdate({ slug }, updateData, { new: true })

      if (data.categoryIds !== undefined) {
        await ProductCategory.deleteMany({ productId: product._id })
        if (data.categoryIds.length) {
          const categoryDocs = data.categoryIds.map((categoryId, i) => ({
            productId: product._id,
            categoryId,
            isPrimary: i === 0,
          }))
          await ProductCategory.insertMany(categoryDocs)
        }
      }

      return response.buildSuccess('Product updated successfully', updated)
    } catch (error: any) {
      response.buildLogger('error', { message: 'Error updating product', error })
      if (error?.code === 11000) return response.buildFailure('A product with this slug already exists')
      return response.buildFailure('Failed to update product')
    }
  }

  async remove(slug: string): Promise<ApiResponse> {
    try {
      const product = await Product.findOne({ slug })
      if (!product) return response.buildFailure('Product not found')

      await Promise.all([
        Product.findByIdAndUpdate(product._id, { status: 'archived' }),
        ProductCategory.deleteMany({ productId: product._id }),
        ProductVariant.updateMany({ productId: product._id }, { status: 'inactive' }),
      ])

      return response.buildSuccess('Product deleted successfully')
    } catch (error) {
      response.buildLogger('error', { message: 'Error deleting product', error })
      return response.buildFailure('Failed to delete product')
    }
  }

  // ---- Options ----

  async listOptions(productSlug: string): Promise<ApiResponse> {
    const product = await Product.findOne({ slug: productSlug })
    if (!product) return response.buildFailure('Product not found')

    const options = await ProductOption.find({ productId: product._id }).sort({ position: 1 }).lean()
    const withValues = await Promise.all(
      options.map(async (opt) => {
        const values = await ProductOptionValue.find({ optionId: opt._id }).sort({ position: 1 }).lean()
        return { ...opt, values }
      })
    )
    return response.buildSuccess('Options fetched successfully', withValues)
  }

  async createOption(
    productSlug: string,
    data: {
      name: string
      slug?: string
      type?: string
      position?: number
      values?: { label: string; value: string; colorCode?: string; image?: string; position?: number }[]
    }
  ): Promise<ApiResponse> {
    const product = await Product.findOne({ slug: productSlug })
    if (!product) return response.buildFailure('Product not found')

    const optionSlug = data.slug || slugify(data.name)

    const option = await ProductOption.create({
      productId: product._id,
      name: data.name,
      slug: optionSlug,
      type: data.type || 'text',
      position: data.position ?? 0,
    })

    if (data.values?.length) {
      await ProductOptionValue.insertMany(
        data.values.map((v) => ({ ...v, optionId: option._id }))
      )
    }

    return response.buildSuccess('Option created successfully', option)
  }

  async updateOption(
    optionId: string,
    data: {
      name?: string
      slug?: string
      type?: string
      position?: number
      values?: { label: string; value: string; colorCode?: string; image?: string; position?: number }[]
    }
  ): Promise<ApiResponse> {
    const option = await ProductOption.findById(optionId)
    if (!option) return response.buildFailure('Option not found')

    const { values, ...optionData } = data
    if (Object.keys(optionData).length > 0) {
      await ProductOption.findByIdAndUpdate(optionId, optionData)
    }

    if (values !== undefined) {
      await ProductOptionValue.deleteMany({ optionId })
      if (values.length > 0) {
        await ProductOptionValue.insertMany(
          values.map((v) => ({ ...v, optionId }))
        )
      }
    }

    return response.buildSuccess('Option updated successfully')
  }

  async removeOption(optionId: string): Promise<ApiResponse> {
    const option = await ProductOption.findById(optionId)
    if (!option) return response.buildFailure('Option not found')

    await Promise.all([
      ProductOptionValue.deleteMany({ optionId }),
      ProductOption.findByIdAndDelete(optionId),
    ])
    return response.buildSuccess('Option deleted successfully')
  }

  // ---- Variants ----

  async listVariants(productSlug: string): Promise<ApiResponse> {
    const product = await Product.findOne({ slug: productSlug })
    if (!product) return response.buildFailure('Product not found')

    const variants = await ProductVariant.find({ productId: product._id }).lean()
    return response.buildSuccess('Variants fetched successfully', variants)
  }

  async createVariant(
    productSlug: string,
    data: {
      sku: string
      optionValueIds?: string[]
      price: number
      comparePrice?: number
      costPrice?: number
      weight?: number
      stock: number
      isDefault?: boolean
      status?: string
    }
  ): Promise<ApiResponse> {
    const product = await Product.findOne({ slug: productSlug })
    if (!product) return response.buildFailure('Product not found')

    const existing = await ProductVariant.findOne({ sku: data.sku })
    if (existing) return response.buildFailure('A variant with this SKU already exists')

    const { stock, ...variantData } = data

    const variant = await ProductVariant.create({
      productId: product._id,
      ...variantData,
      optionValueIds: data.optionValueIds || [],
    })

    await Inventory.create({
      variantId: variant._id,
      sku: variant.sku,
      quantity: stock,
    })

    if (data.isDefault) {
      await ProductVariant.updateMany(
        { productId: product._id, _id: { $ne: variant._id } },
        { isDefault: false }
      )
      await Product.findByIdAndUpdate(product._id, { defaultVariantId: variant._id })
    }

    return response.buildSuccess('Variant created successfully', variant)
  }

  async updateVariant(
    variantId: string,
    data: {
      sku?: string
      optionValueIds?: string[]
      price?: number
      comparePrice?: number
      costPrice?: number
      weight?: number
      stock?: number
      isDefault?: boolean
      status?: string
    }
  ): Promise<ApiResponse> {
    if (data.sku) {
      const existing = await ProductVariant.findOne({ sku: data.sku, _id: { $ne: variantId } })
      if (existing) return response.buildFailure('A variant with this SKU already exists')
    }

    const { stock, ...variantData } = data

    const updateData: Record<string, any> = { ...variantData }
    if (updateData.optionValueIds !== undefined) {
      updateData.optionValueIds = updateData.optionValueIds || []
    }

    const updated = await ProductVariant.findByIdAndUpdate(variantId, updateData, { new: true })
    if (!updated) return response.buildFailure('Variant not found')

    if (stock !== undefined) {
      await Inventory.findOneAndUpdate(
        { variantId },
        { $set: { quantity: stock, sku: updated.sku } },
        { upsert: true }
      )
    }

    if (data.isDefault) {
      await ProductVariant.updateMany(
        { productId: updated.productId, _id: { $ne: variantId } },
        { isDefault: false }
      )
      await Product.findByIdAndUpdate(updated.productId, { defaultVariantId: updated._id })
    }

    return response.buildSuccess('Variant updated successfully', updated)
  }

  async removeVariant(variantId: string): Promise<ApiResponse> {
    const variant = await ProductVariant.findById(variantId)
    if (!variant) return response.buildFailure('Variant not found')

    await Promise.all([
      ProductVariant.findByIdAndDelete(variantId),
      ProductMedia.deleteMany({ variantId }),
      Inventory.deleteOne({ variantId }),
    ])
    return response.buildSuccess('Variant deleted successfully')
  }

  // ---- Media ----

  async listMedia(productSlug: string): Promise<ApiResponse> {
    const product = await Product.findOne({ slug: productSlug })
    if (!product) return response.buildFailure('Product not found')

    const media = await ProductMedia.find({ productId: product._id }).sort({ sortOrder: 1 }).lean()
    return response.buildSuccess('Media fetched successfully', media)
  }

  async createMedia(
    productSlug: string,
    data: { variantId?: string; type?: string; url: string; alt?: string; sortOrder?: number; isPrimary?: boolean }
  ): Promise<ApiResponse> {
    const product = await Product.findOne({ slug: productSlug })
    if (!product) return response.buildFailure('Product not found')

    const media = await ProductMedia.create({ productId: product._id, ...data })
    return response.buildSuccess('Media created successfully', media)
  }

  async updateMedia(mediaId: string, data: { alt?: string; sortOrder?: number; isPrimary?: boolean }): Promise<ApiResponse> {
    const updated = await ProductMedia.findByIdAndUpdate(mediaId, data, { new: true })
    if (!updated) return response.buildFailure('Media not found')
    return response.buildSuccess('Media updated successfully', updated)
  }

  async removeMedia(mediaId: string): Promise<ApiResponse> {
    const deleted = await ProductMedia.findByIdAndDelete(mediaId)
    if (!deleted) return response.buildFailure('Media not found')
    return response.buildSuccess('Media deleted successfully')
  }
}

export default new ProductsService()
