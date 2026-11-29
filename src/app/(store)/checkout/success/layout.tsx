import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Order Confirmation',
  description: 'Your LOVIXA COSMETIC order confirmation and WhatsApp details.',
  robots: { index: false, follow: false },
}

export default function CheckoutSuccessLayout({ children }: { children: React.ReactNode }) {
  return children
}
