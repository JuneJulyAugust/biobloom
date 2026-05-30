import { redirect } from 'next/navigation'

import {
  resolveSiteAccessConfig,
  sanitizeSiteAccessReturnPath,
} from '@/lib/auth/site-access'

type SiteAccessPageProps = {
  searchParams?: Promise<{
    error?: string
    next?: string
  }>
}

export default async function SiteAccessPage({ searchParams }: SiteAccessPageProps = {}) {
  const config = resolveSiteAccessConfig()
  const params = await searchParams
  const returnTo = sanitizeSiteAccessReturnPath(params?.next)

  if (config.state === 'disabled') {
    redirect(returnTo)
  }

  return (
    <main className="appShell authShell">
      <section className="authPanel" aria-label="Private site access">
        <p className="eyebrow">Private study site</p>
        <h1>BioBloom</h1>
        {config.state === 'missing-required' ? (
          <p className="errorText" role="alert">
            BIOBLOOM_SITE_PASSWORD is required before this deployment can show study content.
          </p>
        ) : (
          <>
            <p>Enter the site password before signing in with your family account.</p>
            <form action="/api/site-access" className="authForm" method="post">
              <input name="returnTo" type="hidden" value={returnTo} />
              <label htmlFor="site-password">Site password</label>
              <div className="authInputRow">
                <input
                  autoComplete="current-password"
                  autoFocus
                  id="site-password"
                  name="password"
                  placeholder="Private site password"
                  type="password"
                />
                <button className="primaryAction" type="submit">
                  Continue
                </button>
              </div>
              {params?.error === '1' ? (
                <p className="errorText" role="alert">
                  That password did not match.
                </p>
              ) : null}
            </form>
          </>
        )}
      </section>
    </main>
  )
}
