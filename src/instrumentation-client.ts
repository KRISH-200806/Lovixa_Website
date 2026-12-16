// Client-side Sentry monitoring — dynamically loaded after hydration/idle
// only when NEXT_PUBLIC_SENTRY_DSN is configured, shipping 0 KB otherwise.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

if (dsn && typeof window !== 'undefined') {
  const initSentry = () => {
    void import('@sentry/nextjs').then((Sentry) => {
      Sentry.init({
        dsn,
        tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
      })
    })
  }

  const idleWindow = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
  }

  if (typeof idleWindow.requestIdleCallback === 'function') {
    idleWindow.requestIdleCallback(initSentry, { timeout: 4000 })
  } else {
    window.setTimeout(initSentry, 2500)
  }
}
