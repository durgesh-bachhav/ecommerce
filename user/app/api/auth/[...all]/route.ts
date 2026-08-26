import { getAuth } from '@/lib/auth'

let handler: any = null

async function getHandler() {
  if (!handler) {
    const { toNextJsHandler } = await import('better-auth/next-js')
    const auth = await getAuth()
    handler = toNextJsHandler(auth.handler)
  }
  return handler
}

export async function GET(req: Request) {
  const h = await getHandler()
  return h.GET(req)
}

export async function POST(req: Request) {
  const h = await getHandler()
  return h.POST(req)
}
