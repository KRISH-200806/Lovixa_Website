'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useCartStore } from '@/lib/cart/cart-store'
import { useAuth } from '@/components/providers/AuthProvider'
import { useQuickViewStore } from '@/lib/quick-view/quick-view-store'

const CartDrawer = dynamic(
  () => import('@/components/cart/CartDrawer').then((m) => m.CartDrawer),
  { ssr: false },
)
const AuthModal = dynamic(
  () => import('@/components/auth/AuthModal').then((m) => m.AuthModal),
  { ssr: false },
)
const QuickViewModal = dynamic(
  () => import('@/components/products/QuickViewModal').then((m) => m.QuickViewModal),
  { ssr: false },
)

/**
 * Defers CartDrawer, AuthModal and QuickViewModal JS bundles until the user
 * triggers one of the modals/drawers, keeping initial storefront hydration slim.
 */
export function DeferredChromeModals() {
  const isCartOpen = useCartStore((s) => s.isOpen)
  const { isAuthModalOpen } = useAuth()
  const isQuickViewOpen = useQuickViewStore((s) => s.isOpen)

  const [mountCart, setMountCart] = useState(false)
  const [mountAuth, setMountAuth] = useState(false)
  const [mountQuickView, setMountQuickView] = useState(false)

  useEffect(() => {
    if (isCartOpen && !mountCart) setMountCart(true)
  }, [isCartOpen, mountCart])

  useEffect(() => {
    if (isAuthModalOpen && !mountAuth) setMountAuth(true)
  }, [isAuthModalOpen, mountAuth])

  useEffect(() => {
    if (isQuickViewOpen && !mountQuickView) setMountQuickView(true)
  }, [isQuickViewOpen, mountQuickView])

  return (
    <>
      {mountCart ? <CartDrawer /> : null}
      {mountAuth ? <AuthModal /> : null}
      {mountQuickView ? <QuickViewModal /> : null}
    </>
  )
}
