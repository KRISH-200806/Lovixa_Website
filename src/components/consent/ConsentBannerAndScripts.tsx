'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'
import Link from 'next/link'
import { CONSENT_REQUIRED, getStoredConsent, setStoredConsent } from '@/lib/cookieConsent'
import { useAnalyticsConsent } from '@/lib/hooks/useAnalyticsConsent'

interface Props {
  googleAnalyticsId?: string | null
  metaPixelId?: string | null
}

/**
 * DPDP Act 2023 compliant analytics gate & zero-CLS floating consent banner.
 * No GA4 or Meta Pixel scripts load until explicit Accept consent is granted.
 */
export function ConsentBannerAndScripts({ googleAnalyticsId, metaPixelId }: Props) {
  const consentGranted = useAnalyticsConsent()
  const [showBanner, setShowBanner] = useState(false)

  const hasTrackers = Boolean(googleAnalyticsId || metaPixelId)

  useEffect(() => {
    if (!CONSENT_REQUIRED || !hasTrackers) return
    if (getStoredConsent() === null) {
      setShowBanner(true)
    }
  }, [hasTrackers])

  const handleChoice = (choice: 'granted' | 'denied') => {
    setStoredConsent(choice)
    setShowBanner(false)
  }

  return (
    <>
      {consentGranted && googleAnalyticsId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
            strategy="lazyOnload"
          />
          <Script id="google-analytics" strategy="lazyOnload">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${googleAnalyticsId}');
            `}
          </Script>
        </>
      )}

      {consentGranted && metaPixelId && (
        <Script id="meta-pixel" strategy="lazyOnload">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      {showBanner && (
        <div
          role="region"
          aria-label="Privacy and cookie preferences"
          className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-40 rounded-2xl bg-white/95 backdrop-blur-md border border-[#E8C4D4] shadow-lg p-4 text-xs text-[#2B1822] font-sans"
        >
          <p className="leading-relaxed text-[#2B1822]">
            We use optional analytics cookies to understand site visits. Essential cart features
            always work.{' '}
            <Link href="/privacy-policy" className="underline text-[#6B2D5C] font-semibold">
              Privacy Policy
            </Link>
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleChoice('granted')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handleChoice('denied')}
              className="min-h-[44px] px-4 py-2 rounded-full border border-[#E8C4D4] bg-[#FBF6F8] hover:bg-[#F3E5EC] text-[#2B1822] text-xs font-semibold transition-colors cursor-pointer"
            >
              Reject
            </button>
          </div>
        </div>
      )}
    </>
  )
}
