import crypto from 'crypto'
import { razorpay } from '@/configs/razorpay'
import Order from '@/modules/orders/models/Order'
import Inventory from '@/modules/inventory/models/Inventory'
import response from '@/shared/utils/response'
import type { ApiResponse } from '@/shared/utils/response'

class PaymentsService {
  async createOrder(userId: string, orderId: string): Promise<ApiResponse> {
    try {
      const order = await Order.findOne({ _id: orderId, userId })
      if (!order) return response.buildFailure('Order not found')
      if (order.status !== 'pending') return response.buildFailure('Order is not in pending status')

      const amountInPaise = Math.round(order.total * 100)

      const razorpayOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: order.orderNumber,
        notes: {
          orderId: order._id.toString(),
          userId: order.userId.toString(),
        },
      })

      order.razorpayOrderId = razorpayOrder.id
      await order.save()

      return response.buildSuccess('Razorpay order created', {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: razorpay.key_id,
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error creating Razorpay order', error })
      return response.buildFailure('Failed to create payment order')
    }
  }

  async verify(userId: string, data: {
    razorpayOrderId: string
    razorpayPaymentId: string
    razorpaySignature: string
  }): Promise<ApiResponse> {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`)
        .digest('hex')

      if (expectedSignature !== data.razorpaySignature) {
        return response.buildFailure('Invalid payment signature')
      }

      const order = await Order.findOne({ razorpayOrderId: data.razorpayOrderId })
      if (!order) return response.buildFailure('Order not found')

      order.razorpayPaymentId = data.razorpayPaymentId
      order.razorpaySignature = data.razorpaySignature
      order.paymentStatus = 'paid'
      order.paidAmount = order.total
      await order.save()

      return response.buildSuccess('Payment verified successfully', {
        orderId: order._id,
        orderNumber: order.orderNumber,
        status: order.status,
      })
    } catch (error) {
      response.buildLogger('error', { message: 'Error verifying payment', error })
      return response.buildFailure('Failed to verify payment')
    }
  }

  async handleWebhook(event: string, payload: any): Promise<ApiResponse> {
    try {
      if (event === 'payment.captured') {
        const payment = payload.payment?.entity || payload
        const razorpayOrderId = payment.order_id
        const razorpayPaymentId = payment.id

        const order = await Order.findOne({ razorpayOrderId })
        if (!order) return response.buildFailure('Order not found')

        if (order.status === 'confirmed') {
          return response.buildSuccess('Payment already processed')
        }

        order.razorpayPaymentId = razorpayPaymentId
        order.paymentStatus = 'paid'
        order.paidAmount = order.total
        order.status = 'confirmed'
        await order.save()

        for (const item of order.items) {
          await Inventory.findOneAndUpdate(
            { variantId: item.variantId },
            { $inc: { quantity: -item.quantity } }
          )
        }

        return response.buildSuccess('Payment captured and order confirmed', { orderId: order._id, orderNumber: order.orderNumber })
      }

      if (event === 'payment.failed') {
        const payment = payload.payment?.entity || payload
        const razorpayOrderId = payment.order_id

        const order = await Order.findOne({ razorpayOrderId })
        if (!order) return response.buildFailure('Order not found')

        order.status = 'payment_failed'
        order.paymentStatus = 'failed'
        await order.save()

        return response.buildSuccess('Payment failed recorded', { orderId: order._id })
      }

      if (event === 'refund.created' || event === 'refund.processed') {
        const refund = payload.refund?.entity || payload
        const razorpayPaymentId = refund.payment_id

        const order = await Order.findOne({ razorpayPaymentId })
        if (!order) return response.buildFailure('Order not found')

        order.paymentStatus = 'refunded'
        order.refundAmount = (order.refundAmount || 0) + (refund.amount ? refund.amount / 100 : 0)
        order.refundedAt = new Date()
        await order.save()

        for (const item of order.items) {
          await Inventory.findOneAndUpdate(
            { variantId: item.variantId },
            { $inc: { quantity: item.quantity } }
          )
        }

        return response.buildSuccess('Refund processed', { orderId: order._id })
      }

      return response.buildSuccess('Unhandled event type')
    } catch (error) {
      response.buildLogger('error', { message: 'Error processing webhook', error })
      return response.buildFailure('Failed to process webhook')
    }
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(rawBody)
      .digest('hex')
    return expectedSignature === signature
  }
}

export default new PaymentsService()
