import Cart from './models/Cart'
import ProductVariant from '@/modules/products/models/ProductVariant'
import Product from '@/modules/products/models/Product'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class CartService {
  private async getOrCreateCart(userId: string) {
    let cart = await Cart.findOne({ userId })
    if (!cart) {
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      cart = await Cart.create({ userId, items: [], subtotal: 0, shippingCost: 0, total: 0, expiresAt })
    }
    return cart
  }

  private recalculate(cart: any) {
    const subtotal = cart.items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0)
    cart.subtotal = subtotal
    cart.total = subtotal - (cart.discount || 0) + (cart.shippingCost || 0)
    return cart
  }

  async get(userId: string): Promise<ApiResponse> {
    try {
      const cart = await this.getOrCreateCart(userId)
      return response.buildSuccess('Cart fetched successfully', cart)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching cart', error })
      return response.buildFailure('Failed to fetch cart')
    }
  }

  async addItem(userId: string, data: { variantId: string; quantity: number }): Promise<ApiResponse> {
    try {
      const variant = await ProductVariant.findById(data.variantId).lean()
      if (!variant) return response.buildFailure('Variant not found')
      if (variant.status !== 'active') return response.buildFailure('Variant is not available')

      const product = await Product.findById(variant.productId).select('name status').lean()
      if (!product || product.status !== 'published') return response.buildFailure('Product is not available')

      const cart = await this.getOrCreateCart(userId)

      const existingIndex = cart.items.findIndex((item: any) => item.variantId.toString() === data.variantId)
      if (existingIndex > -1) {
        cart.items[existingIndex].quantity = Math.min(cart.items[existingIndex].quantity + data.quantity, 10)
      } else {
        cart.items.push({
          variantId: variant._id,
          productId: variant.productId,
          sku: variant.sku,
          name: product.name,
          price: variant.price,
          quantity: data.quantity,
        })
      }

      this.recalculate(cart)
      await cart.save()

      return response.buildSuccess('Item added to cart', cart)
    } catch (error) {
      response.buildLogger('error', { message: 'Error adding item to cart', error })
      return response.buildFailure('Failed to add item to cart')
    }
  }

  async updateQuantity(userId: string, variantId: string, quantity: number): Promise<ApiResponse> {
    try {
      const cart = await this.getOrCreateCart(userId)
      const item = cart.items.find((item: any) => item.variantId.toString() === variantId)
      if (!item) return response.buildFailure('Item not found in cart')

      item.quantity = quantity
      this.recalculate(cart)
      await cart.save()

      return response.buildSuccess('Cart updated successfully', cart)
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating cart item', error })
      return response.buildFailure('Failed to update cart item')
    }
  }

  async removeItem(userId: string, variantId: string): Promise<ApiResponse> {
    try {
      const cart = await this.getOrCreateCart(userId)
      cart.items = cart.items.filter((item: any) => item.variantId.toString() !== variantId)
      this.recalculate(cart)
      await cart.save()

      return response.buildSuccess('Item removed from cart', cart)
    } catch (error) {
      response.buildLogger('error', { message: 'Error removing cart item', error })
      return response.buildFailure('Failed to remove cart item')
    }
  }

  async clear(userId: string): Promise<ApiResponse> {
    try {
      const cart = await this.getOrCreateCart(userId)
      cart.items = []
      cart.subtotal = 0
      cart.discount = 0
      cart.total = 0
      await cart.save()

      return response.buildSuccess('Cart cleared successfully', cart)
    } catch (error) {
      response.buildLogger('error', { message: 'Error clearing cart', error })
      return response.buildFailure('Failed to clear cart')
    }
  }

  async merge(userId: string, items: Array<{
    variantId: string
    productId: string
    sku: string
    name: string
    variantLabel?: string
    image?: string
    price: number
    quantity: number
  }>): Promise<ApiResponse> {
    try {
      const cart = await this.getOrCreateCart(userId)

      for (const guestItem of items) {
        const existingIndex = cart.items.findIndex((item: any) => item.variantId.toString() === guestItem.variantId)
        if (existingIndex > -1) {
          cart.items[existingIndex].quantity = Math.max(cart.items[existingIndex].quantity, guestItem.quantity)
        } else {
          cart.items.push({
            variantId: guestItem.variantId,
            productId: guestItem.productId,
            sku: guestItem.sku,
            name: guestItem.name,
            variantLabel: guestItem.variantLabel,
            image: guestItem.image,
            price: guestItem.price,
            quantity: guestItem.quantity,
          })
        }
      }

      this.recalculate(cart)
      await cart.save()

      return response.buildSuccess('Cart merged successfully', cart)
    } catch (error) {
      response.buildLogger('error', { message: 'Error merging cart', error })
      return response.buildFailure('Failed to merge cart')
    }
  }
}

export default new CartService()
