import Redis from 'ioredis'
import { env } from './env'

let redis: Redis | null = null

if (env.REDIS_URL) {
  redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableOfflineQueue: false,
  })

  redis.on('connect', () => console.log('Redis connected'))
  redis.on('error', (err) => console.error('Redis error:', err))
}

export { redis }
