import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Customer Account',
  description: 'Manage your LOVIXA COSMETIC orders, addresses, and wishlist.',
  robots: { index: false, follow: false },
}

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children
}
