import { NextRequest, NextResponse } from 'next/server'

import {
  createSiteAccessToken,
  resolveSiteAccessConfig,
  sanitizeSiteAccessReturnPath,
  siteAccessCookieName,
} from '@/lib/auth/site-access'

export async function POST(request: NextRequest) {
  const config = resolveSiteAccessConfig()
  if (config.state === 'missing-required') {
    return Response.json(
      { error: 'BIOBLOOM_SITE_PASSWORD is required for this deployment.' },
      { status: 503 },
    )
  }

  const formData = await request.formData()
  const returnTo = sanitizeSiteAccessReturnPath(formData.get('returnTo'))

  if (config.state === 'disabled') {
    return NextResponse.redirect(new URL(returnTo, request.url), 303)
  }

  const submittedPassword = formData.get('password')
  if (submittedPassword !== config.password) {
    const retryUrl = new URL('/site-access', request.url)
    retryUrl.searchParams.set('error', '1')
    retryUrl.searchParams.set('next', returnTo)
    return NextResponse.redirect(retryUrl, 303)
  }

  const response = NextResponse.redirect(new URL(returnTo, request.url), 303)
  response.cookies.set({
    httpOnly: true,
    maxAge: 60 * 60 * 12,
    name: siteAccessCookieName,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    value: await createSiteAccessToken(config.password),
  })

  return response
}
