import type { Request, Response, NextFunction } from 'express'

const isObject = (val: unknown): val is Record<string, unknown> =>
  val !== null && typeof val === 'object' && !Array.isArray(val)

const sanitizeValue = (value: unknown): unknown => {
  if (isObject(value)) {
    const sanitized: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$')) continue
      sanitized[key] = sanitizeValue(val)
    }
    return sanitized
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue)
  }
  return value
}

export const sanitize = () => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.body && isObject(req.body)) {
      req.body = sanitizeValue(req.body)
    }
    if (req.query && isObject(req.query)) {
      const sanitizedQuery = sanitizeValue({ ...req.query })
      for (const key of Object.keys(req.query)) {
        delete (req.query as Record<string, unknown>)[key]
      }
      for (const [key, val] of Object.entries(sanitizedQuery)) {
        ;(req.query as Record<string, unknown>)[key] = val
      }
    }
    if (req.params && isObject(req.params)) {
      const sanitizedParams = sanitizeValue({ ...req.params })
      for (const key of Object.keys(req.params)) {
        delete (req.params as Record<string, unknown>)[key]
      }
      for (const [key, val] of Object.entries(sanitizedParams)) {
        ;(req.params as Record<string, unknown>)[key] = val
      }
    }
    next()
  }
}
