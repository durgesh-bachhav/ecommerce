import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '@/configs/db'
import { auth } from '@/configs/better-auth'
import { env } from '@/configs/env'

const run = async () => {
  await connectDB()

  const superAdminEmail = env.SUPER_ADMIN_EMAIL
  const superAdminPassword = env.SUPER_ADMIN_PASSWORD

  try {
    const db = mongoose.connection.db
    if (!db) throw new Error('MongoDB not connected')
    const usersCollection = db.collection('user')

    const existing = await usersCollection.findOne({ email: superAdminEmail })
    if (existing) {
      console.log(`Super admin user already exists (${superAdminEmail}), skipping creation`)
    } else {
      const { user } = await auth.api.createUser({
        body: {
          email: superAdminEmail,
          password: superAdminPassword,
          name: 'Super Admin',
          role: 'superAdmin',
        },
      })
      console.log(`Created super admin user: ${superAdminEmail} (${user.id})`)
    }
  } catch (error) {
    console.error('Failed to create/find super admin user:', error)
    throw error
  }

  console.log('Seeding completed successfully!')
  process.exit(0)
}

if (require.main === module) {
  run().catch((error) => {
    console.error('Seeder failed:', error)
    process.exit(1)
  })
}
