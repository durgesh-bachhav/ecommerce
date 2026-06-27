import 'dotenv/config'
import app from './app'
import { env } from './configs/env'
import { connectDB } from './configs/db'

const start = async () => {
  await connectDB()

  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`)
  })
}

start().catch((error) => {
  console.error('Failed to start server:', error)
  process.exit(1)
})
