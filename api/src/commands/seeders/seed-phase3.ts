import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '@/configs/db'
import ProductVariant from '@/modules/products/models/ProductVariant'
import Inventory from '@/modules/inventory/models/Inventory'
import Order from '@/modules/orders/models/Order'
import OrderCounter from '@/modules/orders/models/OrderCounter'
import Cart from '@/modules/cart/models/Cart'
import Wishlist from '@/modules/wishlist/models/Wishlist'

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min

const run = async () => {
  await connectDB()

  console.log('Seeding Phase 3 data...')

  // Seed Inventory for all active variants
  const variants = await ProductVariant.find({ status: 'active' }).lean()
  console.log(`Found ${variants.length} active variants`)

  let inventoryCount = 0
  for (const variant of variants) {
    const existing = await Inventory.findOne({ variantId: variant._id })
    if (!existing) {
      await Inventory.create({
        variantId: variant._id,
        sku: variant.sku,
        quantity: randomInt(10, 50),
        reservedQuantity: 0,
        lowStockThreshold: 5,
        isTracked: true,
        allowBackorder: false,
      })
      inventoryCount++
    }
  }
  console.log(`Created ${inventoryCount} inventory records`)

  // Seed sample orders for admin demo
  const users = await mongoose.connection.db?.collection('user').find({ role: 'customer' }).limit(3).toArray()
  const customerIds = users?.map((u) => u._id) || []
  const customerEmails = users?.map((u) => u.email) || []

  if (variants.length >= 2 && customerIds.length > 0) {
    const existingOrders = await Order.countDocuments()
    if (existingOrders === 0) {
      await OrderCounter.findOneAndUpdate({}, { sequence: 1000 }, { upsert: true })

      const sampleOrders = [
        { status: 'confirmed', paymentStatus: 'paid' as const },
        { status: 'processing', paymentStatus: 'paid' as const },
        { status: 'shipped', paymentStatus: 'paid' as const },
        { status: 'delivered', paymentStatus: 'paid' as const },
        { status: 'cancelled', paymentStatus: 'refunded' as const },
      ]

      for (let i = 0; i < sampleOrders.length; i++) {
        const orderData = sampleOrders[i]
        const customerIdx = i % customerIds.length
        const v1 = variants[0]
        const v2 = variants[1 % variants.length]

        const items = [
          {
            variantId: v1._id,
            productId: v1.productId,
            sku: v1.sku,
            name: `Sample Product ${i + 1}`,
            price: v1.price,
            quantity: randomInt(1, 3),
            total: v1.price * 2,
          },
        ]

        if (v2) {
          items.push({
            variantId: v2._id,
            productId: v2.productId,
            sku: v2.sku,
            name: `Sample Product ${i + 1}B`,
            price: v2.price,
            quantity: 1,
            total: v2.price,
          })
        }

        const subtotal = items.reduce((s, it) => s + it.total, 0)
        const shippingCost = 0
        const total = subtotal + shippingCost

        const counter = await OrderCounter.findOneAndUpdate(
          {},
          { $inc: { sequence: 1 } },
          { new: true }
        )

        await Order.create({
          orderNumber: `ORD-${counter!.sequence}`,
          userId: customerIds[customerIdx],
          email: customerEmails[customerIdx],
          status: orderData.status,
          items,
          shippingAddress: {
            fullName: 'Test Customer',
            addressLine1: '123 Test Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
            country: 'India',
            phone: '+919876543210',
          },
          shippingMethod: 'Standard Shipping',
          shippingCost,
          subtotal,
          discount: 0,
          total,
          paidAmount: orderData.paymentStatus === 'paid' || orderData.paymentStatus === 'refunded' ? total : undefined,
          paymentStatus: orderData.paymentStatus,
          ...(orderData.status === 'cancelled' ? { cancelledAt: new Date(), cancellationReason: 'Customer requested' } : {}),
          ...(orderData.status === 'delivered' ? { deliveredAt: new Date() } : {}),
        })
      }
      console.log(`Created ${sampleOrders.length} sample orders`)
    } else {
      console.log('Orders already exist, skipping sample orders')
    }
  } else {
    console.log('Not enough variants or customers for sample orders')
  }

  console.log('Phase 3 seeding completed!')
  process.exit(0)
}

if (require.main === module) {
  run().catch((error) => {
    console.error('Seeder failed:', error)
    process.exit(1)
  })
}
