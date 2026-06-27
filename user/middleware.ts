import { NextRequest, NextResponse } from 'next/server'

const protectedRoutes = ['/orders', '/profile', '/wishlist', '/checkout']

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))

  if (isProtected) {
    try {
      const response = await fetch(`${req.nextUrl.origin}/api/auth/get-session`, {
        headers: {
          cookie: req.headers.get('cookie') || '',
        },
      })

      if (!response.ok) {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
      }
    } catch {
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/orders/:path*', '/profile/:path*', '/wishlist/:path*', '/checkout/:path*'],
}
