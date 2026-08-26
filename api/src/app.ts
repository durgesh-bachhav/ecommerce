import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { sanitize } from '@/shared/middlewares/sanitize.middleware'
import morgan from 'morgan'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import { toNodeHandler } from 'better-auth/node'
import { auth } from '@/configs/better-auth'
import { env } from '@/configs/env'
import routes from '@/routes/index'
import { generalLimiter } from '@/shared/middlewares/rate-limiter.middleware'

const app = express()

app.use(helmet())
app.use(compression())
app.use(cookieParser())
app.use(sanitize())

app.use(
  cors({
    origin: env.CORS_ALLOWED_ORIGINS.split(','),
    credentials: true,
  })
)

app.use(generalLimiter)

if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

app.all('/api/auth/*splat', toNodeHandler(auth))

app.use(
  express.json({
    limit: '10mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf.toString()
    },
  })
)
app.use(express.urlencoded({ extended: true }))

app.use(routes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'success', message: 'API is running', timestamp: new Date().toISOString() })
})

app.use((_req, res) => {
  res.status(404).json({ status: 'failure', message: 'Route not found' })
})

export default app
