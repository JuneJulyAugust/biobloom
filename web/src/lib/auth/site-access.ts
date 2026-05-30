export const siteAccessCookieName = 'biobloom.siteAccess'

export type SiteAccessConfig =
  | { state: 'disabled' }
  | { state: 'enabled'; password: string }
  | { state: 'missing-required' }

type SiteAccessEnvironment = Record<string, string | undefined>

const tokenPrefix = 'v1.'

export function resolveSiteAccessConfig(
  env: SiteAccessEnvironment = process.env,
): SiteAccessConfig {
  const password = env.BIOBLOOM_SITE_PASSWORD?.trim()
  if (password) {
    return { state: 'enabled', password }
  }

  const passwordRequired =
    env.BIOBLOOM_REQUIRE_SITE_PASSWORD === 'true' ||
    (env.VERCEL === '1' && env.BIOBLOOM_DATA_SOURCE === 'postgres')

  return passwordRequired ? { state: 'missing-required' } : { state: 'disabled' }
}

export async function createSiteAccessToken(password: string) {
  const digest = await sha256(`biobloom-site-access:${password}`)
  return `${tokenPrefix}${digest}`
}

export async function isSiteAccessTokenValid(
  candidateToken: string | undefined,
  password: string,
) {
  if (!candidateToken?.startsWith(tokenPrefix)) {
    return false
  }

  const expectedToken = await createSiteAccessToken(password)
  return constantTimeEqual(candidateToken, expectedToken)
}

export function sanitizeSiteAccessReturnPath(value: unknown) {
  if (typeof value !== 'string') {
    return '/'
  }

  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/site-access')) {
    return '/'
  }

  return value
}

export function isSiteAccessBypassPath(pathname: string) {
  return (
    pathname === '/site-access' ||
    pathname === '/api/site-access' ||
    pathname === '/favicon.ico' ||
    pathname.startsWith('/_next/')
  )
}

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) {
    return false
  }

  let result = 0
  for (let index = 0; index < left.length; index += 1) {
    result |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }

  return result === 0
}
