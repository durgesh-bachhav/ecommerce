import type { User, Session } from 'better-auth'

declare global {
  namespace Express {
    interface Request {
      user?: User & {
        firstName?: string
        lastName?: string
        mobile?: string
        status?: string
        avatar?: string
      }
      session?: Session
      rawBody?: string
    }
  }
}
