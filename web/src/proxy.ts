import { NextResponse, type NextRequest } from 'next/server'

import {
  isSiteAccessBypassPath,
  isSiteAccessTokenValid,
  resolveSiteAccessConfig,
  siteAccessCookieName,
} from '@/lib/auth/site-access'

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (isSiteAccessBypassPath(pathname)) {
    return NextResponse.next()
  }

  const config = resolveSiteAccessConfig()
  if (config.state === 'disabled') {
    return NextResponse.next()
  }

  if (config.state === 'missing-required') {
    return new Response('BIOBLOOM_SITE_PASSWORD is required for this deployment.', {
      status: 503,
    })
  }

  const cookieValue = request.cookies.get(siteAccessCookieName)?.value
  if (await isSiteAccessTokenValid(cookieValue, config.password)) {
    return NextResponse.next()
  }

  if (pathname.startsWith('/api/')) {
    return Response.json({ error: 'Private site access is required.' }, { status: 401 })
  }

  const signInUrl = request.nextUrl.clone()
  signInUrl.pathname = '/site-access'
  signInUrl.search = ''
  signInUrl.searchParams.set('next', `${pathname}${search}`)
  return NextResponse.redirect(signInUrl)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
