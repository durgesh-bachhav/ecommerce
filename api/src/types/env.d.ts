declare namespace NodeJS {
  interface ProcessEnv {
    NODE_ENV: 'development' | 'production' | 'test'
    PORT?: string
    MONGODB_URI: string
    BETTER_AUTH_SECRET: string
    BETTER_AUTH_BASE_URL: string
    GOOGLE_CLIENT_ID?: string
    GOOGLE_CLIENT_SECRET?: string
    SUPER_ADMIN_EMAIL?: string
    SUPER_ADMIN_PASSWORD?: string
    CORS_ALLOWED_ORIGINS: string
    SMTP_HOST?: string
    SMTP_PORT?: string
    SMTP_USER?: string
    SMTP_PASS?: string
    AWS_ACCESS_KEY_ID?: string
    AWS_SECRET_ACCESS_KEY?: string
    AWS_REGION?: string
    S3_BUCKET?: string
    RAZORPAY_KEY_ID: string
    RAZORPAY_KEY_SECRET: string
    RAZORPAY_WEBHOOK_SECRET: string
    REDIS_URL?: string
  }
}
