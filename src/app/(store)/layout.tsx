import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import { ConsentBannerAndScripts } from '@/components/consent/ConsentBannerAndScripts'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { DeferredChromeModals } from '@/components/layout/DeferredChromeModals'
import { StoreSettingsProvider, type StoreSettingsData } from '@/components/providers/StoreSettingsProvider'
import { LayoutChromeProvider } from '@/components/providers/LayoutChromeProvider'
import { AuthProvider } from '@/components/providers/AuthProvider'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { getStorefrontSearchCatalog, getStorefrontSEOSettings } from '@/lib/cms/products'
import { getStoreSettings } from '@/lib/cms/queries'
import {
  getAnnouncementBarData,
  getFooterData,
  getHeaderData,
  getUiCopyData,
} from '@/lib/cms/layout'
import {
  DEFAULT_HOME_TITLE,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  SITE_NAME,
  getCanonicalBaseUrl,
} from '@/lib/seo-constants'
import '../globals.css'

const outfit = Outfit({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-outfit',
})

export const metadata: Metadata = {
  metadataBase: new URL(getCanonicalBaseUrl()),
  applicationName: SITE_NAME,
  title: {
    default: DEFAULT_HOME_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: SITE_NAME, url: getCanonicalBaseUrl() }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.png', sizes: '512x512', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: [{ url: '/favicon.ico' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
}

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [seo, storeSettings, announcementBar, headerData, footerData, uiCopyData, searchCatalog] =
    await Promise.all([
      getStorefrontSEOSettings(),
      getStoreSettings(),
      getAnnouncementBarData(),
      getHeaderData(),
      getFooterData(),
      getUiCopyData(),
      getStorefrontSearchCatalog(),
    ])

  return (
    <html lang="en" className={outfit.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${outfit.className} min-h-screen flex flex-col bg-[#FBF6F8] text-[#2B1822] antialiased selection:bg-[#6B2D5C] selection:text-white`}
      >
        <ConsentBannerAndScripts
          googleAnalyticsId={seo.googleAnalyticsId}
          metaPixelId={seo.metaPixelId}
        />

        <AuthProvider>
          <StoreSettingsProvider initialSettings={storeSettings as unknown as StoreSettingsData}>
            <LayoutChromeProvider
              policyNavHeading={footerData.policyNavHeading}
              policyLinks={footerData.policyLinks}
              uiCopy={uiCopyData}
            >
              <AnnouncementBar data={announcementBar} />
              <Header data={headerData} catalogProducts={searchCatalog} />
              <main className="flex-1">{children}</main>
              <Footer data={footerData} />
              <DeferredChromeModals />
              <WhatsAppButton settings={storeSettings as unknown as StoreSettingsData} />
            </LayoutChromeProvider>
          </StoreSettingsProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
