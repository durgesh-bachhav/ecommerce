import Order, { type IOrder, type OrderStatus, type PaymentStatus } from './models/Order'
import OrderCounter from './models/OrderCounter'
import Cart from '@/modules/cart/models/Cart'
import Address from '@/modules/auth/models/Address'
import ProductVariant from '@/modules/products/models/ProductVariant'
import Product from '@/modules/products/models/Product'
import Inventory from '@/modules/inventory/models/Inventory'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled', 'payment_failed', 'on_hold'],
  confirmed: ['processing', 'cancelled', 'on_hold'],
  processing: ['packed', 'on_hold'],
  packed: ['shipped', 'on_hold'],
  shipped: ['delivered', 'on_hold'],
  delivered: ['completed', 'returned', 'on_hold'],
  completed: ['returned', 'on_hold'],
  cancelled: [],
  returned: ['refunded', 'on_hold'],
  refunded: [],
  payment_failed: ['pending', 'cancelled', 'on_hold'],
  on_hold: ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed', 'cancelled', 'returned', 'refunded', 'payment_failed'],
}

async function generateOrderNumber(): Promise<string> {
  const counter = await OrderCounter.findOneAndUpdate(
    {},
    { $inc: { sequence: 1 } },
    { new: true, upsert: true }
  )
  return `ORD-${counter.sequence}`
}

class OrdersService {
  async create(userId: string, data: {
    cartId: string
    email: string
    addressId?: string
    shippingAddress?: {
      fullName: string
      addressLine1: string
      addressLine2?: string
      city: string
      state: string
      pincode: string
      country: string
      phone: string
    }
    shippingMethod?: string
    notes?: string
  }): Promise<ApiResponse> {
    try {
      const cart = await Cart.findOne({ userId })
      if (!cart) return response.buildFailure('Cart not found')
      if (!cart.items || cart.items.length === 0) return response.buildFailure('Cart is empty')

      let shippingAddress = data.shippingAddress
      if (!shippingAddress && data.addressId) {
        const address = await Address.findOne({ _id: data.addressId, userId })
        if (!address) return response.buildFailure('Address not found')
        shippingAddress = {
          fullName: address.fullName,
          addressLine1: address.addressLine1,
          addressLine2: address.addressLine2,
          city: address.city,
          state: address.state,
          pincode: address.postalCode,
          country: address.country,
          phone: address.mobile,
        }
      }
      if (!shippingAddress) return response.buildFailure('Shipping address is required')

      const orderItems: any[] = []
      let subtotal = 0

      for (const item of cart.items) {
        const variant = await ProductVariant.findById(item.variantId)
        if (!variant) return response.buildFailure(`Variant ${item.sku} not found`)
        if (variant.status !== 'active') return response.buildFailure(`Variant ${item.sku} is no longer available`)

        const product = await Product.findById(item.productId)
        if (!product || product.status !== 'published') return response.buildFailure(`Product ${item.name} is no longer available`)

        const inventory = await Inventory.findOne({ variantId: item.variantId })
        if (inventory && inventory.isTracked && !inventory.allowBackorder) {
          if (inventory.quantity < item.quantity) {
            return response.buildFailure(`Insufficient stock for ${item.name} (${item.sku}). Available: ${inventory.quantity}`)
          }
        }

        const lineTotal = variant.price * item.quantity
        subtotal += lineTotal

        orderItems.push({
          variantId: item.variantId,
          productId: item.productId,
          sku: item.sku,
          name: item.name,
          variantLabel: item.variantLabel,
          image: item.image,
          price: variant.price,
          quantity: item.quantity,
          total: lineTotal,
        })
      }

      const shippingCost = 0
      const total = subtotal + shippingCost

      const orderNumber = await generateOrderNumber()

      const order = await Order.create({
        orderNumber,
        userId,
        email: data.email,
        status: 'pending',
        items: orderItems,
        shippingAddress,
        shippingMethod: data.shippingMethod || 'Standard Shipping',
        shippingCost,
        subtotal,
        discount: cart.discount || 0,
        total,
        paymentStatus: 'pending',
        notes: data.notes,
      })

      return response.buildSuccess('Order created successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error creating order', error })
      return response.buildFailure('Failed to create order')
    }
  }

  async list(userId: string, query: { page?: number; perPage?: number; status?: string }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const skip = (page - 1) * limit

      const filter: Record<string, any> = { userId }
      if (query.status) filter.status = query.status

      const [orders, total] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Order.countDocuments(filter),
      ])

      return response.buildSuccess('Orders fetched successfully', {
        records: orders,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching orders', error })
      return response.buildFailure('Failed to fetch orders')
    }
  }

  async getById(userId: string, orderId: string): Promise<ApiResponse> {
    try {
      const order = await Order.findOne({ _id: orderId, userId }).lean()
      if (!order) return response.buildFailure('Order not found')
      return response.buildSuccess('Order fetched successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching order', error })
      return response.buildFailure('Failed to fetch order')
    }
  }

  async cancel(userId: string, orderId: string, reason: string): Promise<ApiResponse> {
    try {
      const order = await Order.findOne({ _id: orderId, userId })
      if (!order) return response.buildFailure('Order not found')

      if (!['pending', 'confirmed'].includes(order.status)) {
        return response.buildFailure('Order cannot be cancelled at current status')
      }

      order.status = 'cancelled'
      order.cancellationReason = reason
      order.cancelledAt = new Date()
      await order.save()

      return response.buildSuccess('Order cancelled successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error cancelling order', error })
      return response.buildFailure('Failed to cancel order')
    }
  }

  async adminList(query: {
    page?: number
    perPage?: number
    status?: string
    paymentStatus?: string
    search?: string
    startDate?: string
    endDate?: string
  }): Promise<ApiResponse> {
    try {
      const page = Math.abs(query.page || 1)
      const limit = Math.abs(query.perPage || 10)
      const skip = (page - 1) * limit

      const filter: Record<string, any> = {}

      if (query.status) filter.status = query.status
      if (query.paymentStatus) filter.paymentStatus = query.paymentStatus

      if (query.search) {
        filter.$or = [
          { orderNumber: { $regex: query.search, $options: 'i' } },
          { email: { $regex: query.search, $options: 'i' } },
        ]
      }

      if (query.startDate || query.endDate) {
        filter.createdAt = {}
        if (query.startDate) filter.createdAt.$gte = new Date(query.startDate)
        if (query.endDate) filter.createdAt.$lte = new Date(query.endDate)
      }

      const [orders, total] = await Promise.all([
        Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Order.countDocuments(filter),
      ])

      return response.buildSuccess('Orders fetched successfully', {
        records: orders,
        total,
        page,
        perPage: limit,
        totalPages: Math.ceil(total / limit),
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching orders', error })
      return response.buildFailure('Failed to fetch orders')
    }
  }

  async adminGetById(orderId: string): Promise<ApiResponse> {
    try {
      const order = await Order.findById(orderId).lean()
      if (!order) return response.buildFailure('Order not found')
      return response.buildSuccess('Order fetched successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error fetching order', error })
      return response.buildFailure('Failed to fetch order')
    }
  }

  async updateStatus(orderId: string, status: OrderStatus, reason?: string): Promise<ApiResponse> {
    try {
      const order = await Order.findById(orderId)
      if (!order) return response.buildFailure('Order not found')

      const currentStatus = order.status as OrderStatus
      const allowed = VALID_TRANSITIONS[currentStatus]
      if (!allowed || !allowed.includes(status)) {
        return response.buildFailure(`Cannot transition from ${currentStatus} to ${status}`)
      }

      order.status = status

      if (status === 'delivered') order.deliveredAt = new Date()
      if (status === 'cancelled') {
        order.cancelledAt = new Date()
        order.cancellationReason = reason
      }
      if (status === 'returned') {
        order.returnedAt = new Date()
        order.returnReason = reason
      }

      await order.save()

      return response.buildSuccess(`Order status updated to ${status}`, order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating order status', error })
      return response.buildFailure('Failed to update order status')
    }
  }

  async updateTracking(orderId: string, trackingNumber: string): Promise<ApiResponse> {
    try {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { trackingNumber },
        { new: true }
      )
      if (!order) return response.buildFailure('Order not found')
      return response.buildSuccess('Tracking number updated', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating tracking', error })
      return response.buildFailure('Failed to update tracking')
    }
  }

  async processRefund(orderId: string, amount: number, reason: string): Promise<ApiResponse> {
    try {
      const order = await Order.findById(orderId)
      if (!order) return response.buildFailure('Order not found')
      if (order.paymentStatus !== 'paid') return response.buildFailure('Order has not been paid')

      order.paymentStatus = amount >= order.total ? 'refunded' : 'partially_refunded'
      order.refundAmount = (order.refundAmount || 0) + amount
      order.refundedAt = new Date()
      order.returnReason = reason
      await order.save()

      return response.buildSuccess('Refund processed successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error processing refund', error })
      return response.buildFailure('Failed to process refund')
    }
  }

  async adminCancel(orderId: string, reason: string): Promise<ApiResponse> {
    try {
      const order = await Order.findById(orderId)
      if (!order) return response.buildFailure('Order not found')

      order.status = 'cancelled'
      order.cancellationReason = reason
      order.cancelledAt = new Date()
      await order.save()

      return response.buildSuccess('Order cancelled successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error cancelling order', error })
      return response.buildFailure('Failed to cancel order')
    }
  }

  async updateNotes(orderId: string, notes: string): Promise<ApiResponse> {
    try {
      const order = await Order.findByIdAndUpdate(
        orderId,
        { notes },
        { new: true }
      )
      if (!order) return response.buildFailure('Order not found')
      return response.buildSuccess('Notes updated successfully', order)
    } catch (error) {
      response.buildLogger('error', { message: 'Error updating notes', error })
      return response.buildFailure('Failed to update notes')
    }
  }
}

export default new OrdersService()
