import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shopping Bag',
  description: 'Review your LOVIXA COSMETIC shopping bag and proceed to checkout.',
  robots: { index: false, follow: false },
}

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children
}
