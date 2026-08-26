import { betterAuth } from 'better-auth'
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import mongoose from 'mongoose'

let authInstance: any = null

export async function getAuth(): Promise<any> {
  if (authInstance) return authInstance

  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGODB_URI!)
  }

  authInstance = betterAuth({
    database: mongodbAdapter(mongoose.connection as any),
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_BASE_URL!,
    trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL!],

    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 8,
      maxPasswordLength: 256,
      sendResetPassword: async () => {},
    },

    emailVerification: {
      sendOnSignUp: false,
      sendVerificationEmail: async () => {},
    },

    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID || '',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      },
    },

    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },

    user: {
      additionalFields: {
        role: { type: 'string', defaultValue: 'customer' },
        firstName: { type: 'string', required: false },
        lastName: { type: 'string', required: false },
        mobile: { type: 'string', required: false },
        status: { type: 'string', defaultValue: 'active' },
        avatar: { type: 'string', required: false },
      },
    },
  })

  return authInstance
}
