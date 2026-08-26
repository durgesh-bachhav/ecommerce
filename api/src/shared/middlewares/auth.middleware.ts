import type { Request, Response, NextFunction } from 'express'
import { auth } from '@/configs/better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import response from '@/shared/utils/response'

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) })
    if (!session) {
      response.sendFailure(res, 'Unauthorized — please log in', 401)
      return
    }
    req.user = session.user as typeof req.user
    req.session = session.session
    next()
  } catch {
    response.sendFailure(res, 'Unauthorized — please log in', 401)
  }
}

export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) })
    if (session) {
      req.user = session.user as typeof req.user
      req.session = session.session
    }
  } catch {
    // silently continue without authentication
  }
  next()
}

export const requireRole = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      response.sendFailure(res, 'Unauthorized', 401)
      return
    }
    if (!roles.includes(req.user.role as string)) {
      response.sendFailure(res, 'Forbidden — insufficient permissions', 403)
      return
    }
    next()
  }
}

export const requirePermission = (permission: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      response.sendFailure(res, 'Unauthorized', 401)
      return
    }
    try {
      const [resource, action] = permission.split(':')
      const result = await auth.api.userHasPermission({
        headers: fromNodeHeaders(req.headers),
        body: { permissions: { [resource]: [action] } },
      })
      if (!result.success) {
        response.sendFailure(res, 'Forbidden — insufficient permissions', 403)
        return
      }
      next()
    } catch {
      response.sendFailure(res, 'Forbidden — insufficient permissions', 403)
    }
  }
}
