'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ShoppingBag, Search, User, Menu, X, Heart, ArrowRight, ChevronDown } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useCartStore } from '@/lib/cart/cart-store'
import { useWishlistStore } from '@/lib/wishlist/wishlist-store'
import { useAuth } from '@/components/providers/AuthProvider'
import { useCurrency, useStoreSettings } from '@/components/providers/StoreSettingsProvider'
import {
  DEFAULT_HEADER,
  DEFAULT_HEADER_SEARCH_PRODUCTS,
  type LayoutHeaderData,
  type LayoutSearchProduct,
} from '@/lib/cms/layout-defaults'

function NavAnchor({
  href,
  className,
  onClick,
  children,
}: {
  href: string
  className?: string
  onClick?: () => void
  children: React.ReactNode
}) {
  if (href.startsWith('https://')) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} prefetch={!href.startsWith('/#')} className={className} onClick={onClick}>
      {children}
    </Link>
  )
}

export function Header({
  storeName = 'LOVIXA COSMETIC',
  data,
  catalogProducts,
}: {
  storeName?: string
  data?: LayoutHeaderData
  catalogProducts?: LayoutSearchProduct[]
}) {
  const router = useRouter()
  const headerConfig = data || DEFAULT_HEADER
  const desktopNavItems = headerConfig.navItems.filter((item) => item.showOnDesktop)
  const mobileNavItems = headerConfig.navItems.filter((item) => item.showOnMobile)

  const liveCatalog: LayoutSearchProduct[] =
    catalogProducts && catalogProducts.length > 0 ? catalogProducts : DEFAULT_HEADER_SEARCH_PRODUCTS
  const featuredProducts: LayoutSearchProduct[] =
    headerConfig.searchSettings.featuredSearchProducts.length > 0
      ? headerConfig.searchSettings.featuredSearchProducts
      : liveCatalog.slice(0, 3)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [mounted, setMounted] = useState(false)
  const { openCart, getTotalItems } = useCartStore()
  const { getTotalItems: getWishlistCount } = useWishlistStore()
  const { user, openAuthModal, logout } = useAuth()
  const { formatPrice } = useCurrency()
  const totalItems = getTotalItems()
  const wishlistCount = getWishlistCount()

  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!searchOpen && !mobileMenuOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setSearchQuery('')
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [searchOpen, mobileMenuOpen])

  // Quick live search matching against live CMS catalog products
  const searchResults = searchQuery.trim()
    ? liveCatalog.filter(
      (p) =>
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    : []

  const storeSettings = useStoreSettings()
  const logoSrc =
    (typeof storeSettings?.branding?.logo === 'object' && storeSettings?.branding?.logo?.url) ||
    storeSettings?.branding?.logoUrl ||
    '/images/lovixa-logo.webp'
  const logoAlt = storeSettings?.branding?.logoAlt || storeSettings?.storeName || storeName || 'LOVIXA COSMETIC'

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${isScrolled
          ? 'bg-[#FBF6F8]/98 backdrop-blur-md shadow-xs border-b border-[#E8C4D4]/60 py-0'
          : 'bg-[#FBF6F8] border-b border-[#E8C4D4]/40 py-0.5'
          }`}
      >
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile & Tablet menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center text-[#2B1822] hover:text-[#6B2D5C] cursor-pointer shrink-0"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Luxury Brand Logo */}
          <Link href="/" className="flex flex-col justify-center shrink-0 py-1" aria-label={`${logoAlt} - Home`}>
            <div className="relative h-7 sm:h-9 md:h-10 w-28 sm:w-36 md:w-40">
              <Image
                src={logoSrc}
                alt={logoAlt}
                fill
                className="object-contain object-left"
                sizes="(max-width: 640px) 112px, (max-width: 768px) 144px, 160px"
              />
            </div>
          </Link>

          {/* Desktop Navigation (CMS-driven) */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-7 2xl:gap-8 text-xs font-bold tracking-wider uppercase text-[#2B1822] shrink-0">
            {desktopNavItems.map((item) =>
              item.children && item.children.length > 0 ? (
                <div key={`${item.label}-${item.link}`} className="relative group shrink-0">
                  <NavAnchor
                    href={item.link}
                    className="inline-flex items-center gap-1 hover:text-[#6B2D5C] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-1 px-1.5 py-0.5 text-[9px] rounded-full bg-[#6B2D5C] text-white">
                        {item.badge}
                      </span>
                    )}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </NavAnchor>
                  <div className="absolute left-0 top-full mt-2 w-52 bg-[#FBF6F8] border border-[#E8C4D4]/70 rounded-2xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                    {item.children.map((child) => (
                      <NavAnchor
                        key={`${child.label}-${child.link}`}
                        href={child.link}
                        className="flex items-center justify-between px-4 py-2 text-xs font-semibold normal-case tracking-normal text-[#2B1822] hover:bg-[#E8C4D4]/25 hover:text-[#6B2D5C]"
                      >
                        <span>{child.label}</span>
                        {child.badge && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-full bg-[#E8C4D4]/50 text-[#6B2D5C]">
                            {child.badge}
                          </span>
                        )}
                      </NavAnchor>
                    ))}
                  </div>
                </div>
              ) : (
                <NavAnchor
                  key={`${item.label}-${item.link}`}
                  href={item.link}
                  className="hover:text-[#6B2D5C] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 text-[9px] rounded-full bg-[#6B2D5C] text-white">
                      {item.badge}
                    </span>
                  )}
                </NavAnchor>
              ),
            )}
            {headerConfig.ctaButton.enabled && (
              <NavAnchor
                href={headerConfig.ctaButton.link}
                className="px-3.5 py-1.5 rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white text-[11px] font-bold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0"
              >
                {headerConfig.ctaButton.label}
              </NavAnchor>
            )}
          </nav>

          {/* Action icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">

            {/* Live Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#2B1822] hover:text-[#6B2D5C] rounded-full hover:bg-[#E8C4D4]/20 transition-colors cursor-pointer shrink-0"
              title="Search formulations"
              aria-label="Search formulations"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-[#2B1822] hover:text-[#6B2D5C] rounded-full hover:bg-[#E8C4D4]/20 transition-colors shrink-0"
              title="My Wishlist"
              aria-label="My Wishlist"
            >
              <Heart className="w-5 h-5" />
              {mounted && wishlistCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-[#6B2D5C] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-in zoom-in-75 duration-200">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* User Account / Auth Menu */}
            {mounted && user ? (
              <div className="relative group shrink-0">
                <Link
                  href="/account"
                  className="flex items-center gap-1.5 min-h-[44px] p-1.5 pr-2 xl:pr-2.5 text-[#2B1822] hover:text-[#6B2D5C] rounded-full hover:bg-[#E8C4D4]/20 transition-colors border border-[#E8C4D4]/60 shrink-0 whitespace-nowrap"
                  title="My Account"
                  aria-label="My Account"
                >
                  <div className="w-7 h-7 rounded-full bg-[#2B1822] text-[#E8C4D4] text-xs font-bold flex items-center justify-center shrink-0">
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold max-w-[80px] truncate hidden xl:inline text-[#2B1822]">
                    {user.name?.split(' ')[0] || user.email.split('@')[0]}
                  </span>
                </Link>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-full mt-2 w-48 bg-[#FBF6F8] border border-[#E8C4D4]/70 rounded-2xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                  <div className="px-4 py-2 border-b border-[#E8C4D4]/40">
                    <p className="text-xs font-bold text-[#2B1822] truncate">{user.name || 'Customer'}</p>
                    <p className="text-[11px] text-[#6A5A63] truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    className="block px-4 py-2 text-xs text-[#2B1822] hover:bg-[#E8C4D4]/25 hover:text-[#6B2D5C] font-medium"
                  >
                    Account Dashboard
                  </Link>
                  <Link
                    href="/account?tab=orders"
                    className="block px-4 py-2 text-xs text-[#2B1822] hover:bg-[#E8C4D4]/25 hover:text-[#6B2D5C] font-medium"
                  >
                    My Orders &amp; Receipts
                  </Link>
                  <Link
                    href="/account?tab=wishlist"
                    className="block px-4 py-2 text-xs text-[#2B1822] hover:bg-[#E8C4D4]/25 hover:text-[#6B2D5C] font-medium"
                  >
                    Saved Wishlist
                  </Link>
                  <div className="border-t border-[#E8C4D4]/40 my-1"></div>
                  <button
                    onClick={() => logout()}
                    className="w-full text-left px-4 py-2 text-xs text-[#6B2D5C] hover:bg-[#E8C4D4]/25 font-medium cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] py-1.5 px-2.5 xl:px-3 rounded-full text-xs font-semibold bg-[#FBF6F8] hover:bg-[#E8C4D4]/30 text-[#2B1822] border border-[#E8C4D4]/70 transition cursor-pointer whitespace-nowrap shrink-0"
                title="Sign In"
                aria-label="Sign In"
              >
                <User className="w-4 h-4 text-[#6B2D5C] shrink-0" />
                <span className="hidden xl:inline whitespace-nowrap">Sign In</span>
              </button>
            )}

            {/* Cart Trigger */}
            <button
              type="button"
              onClick={openCart}
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center text-[#2B1822] hover:text-[#6B2D5C] rounded-full hover:bg-[#E8C4D4]/20 transition-colors cursor-pointer shrink-0"
              aria-label="Open Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {mounted && totalItems > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-[#6B2D5C] text-white text-[11px] font-bold rounded-full flex items-center justify-center animate-in zoom-in-75 duration-200">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation (CMS-driven) */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="lg:hidden border-t border-[#E8C4D4]/60 bg-[#FBF6F8] px-4 sm:px-6 md:px-8 pt-3 pb-6 space-y-3 shadow-lg animate-in slide-in-from-top-2 duration-200"
          >
            {mobileNavItems.map((item, idx) => (
              <div key={`${item.label}-${item.link}`} className="space-y-1.5">
                <NavAnchor
                  href={item.link}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block text-base ${item.highlight
                    ? 'font-semibold text-[#6B2D5C]'
                    : idx === 0
                      ? 'font-semibold text-[#2B1822] hover:text-[#6B2D5C]'
                      : 'font-medium text-[#2B1822] hover:text-[#6B2D5C]'
                    }`}
                >
                  {item.mobileLabel || item.label}
                </NavAnchor>
                {item.children && item.children.length > 0 && (
                  <div className="pl-3 space-y-1 border-l border-[#E8C4D4]/60">
                    {item.children.map((child) => (
                      <NavAnchor
                        key={`${child.label}-${child.link}`}
                        href={child.link}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-sm text-[#2B1822]/80 hover:text-[#6B2D5C] py-0.5"
                      >
                        {child.label}
                      </NavAnchor>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {headerConfig.ctaButton.enabled && (
              <NavAnchor
                href={headerConfig.ctaButton.link}
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-2.5 text-center text-sm font-semibold rounded-full bg-[#2B1822] hover:bg-[#38202E] text-white"
              >
                {headerConfig.ctaButton.label}
              </NavAnchor>
            )}
            {mounted && user ? (
              <div className="pt-2 border-t border-[#E8C4D4]/50 space-y-2">
                <div className="text-xs text-[#2B1822]/60 font-semibold">Signed in as {user.email}</div>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-sm font-medium text-[#2B1822]"
                >
                  My Account
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    logout()
                  }}
                  className="block text-sm font-medium text-[#6B2D5C]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-[#E8C4D4]/50">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    openAuthModal('login')
                  }}
                  className="w-full py-3 text-center text-sm font-semibold rounded-full bg-[#6B2D5C] hover:bg-[#562349] text-white shadow-xs cursor-pointer"
                >
                  Sign In / Register
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Live Search Drawer / Modal */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search formulations"
          className="fixed inset-0 z-50 flex flex-col justify-start bg-black/60 backdrop-blur-xs animate-in fade-in duration-200 select-none"
          onClick={() => {
            setSearchOpen(false)
            setSearchQuery('')
          }}
        >
          <div
            className="w-full bg-[#FBF6F8] border-b border-[#E8C4D4]/70 shadow-xl px-4 py-5 sm:p-6 md:p-8 select-text"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
              {/* Top Bar with Input & Close */}
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[#6A5A63] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={headerConfig.searchSettings.searchPlaceholder}
                    className="w-full pl-11 pr-12 py-3 sm:py-3.5 bg-white rounded-full border border-[#E8C4D4]/80 text-sm sm:text-base text-[#2B1822] placeholder:text-[#6A5A63] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#6B2D5C]/20 focus:border-[#6B2D5C] transition-all font-sans"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6A5A63] hover:text-[#6B2D5C] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false)
                    setSearchQuery('')
                  }}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#2B1822]/60 hover:text-[#2B1822] rounded-full hover:bg-[#E8C4D4]/25 transition-colors cursor-pointer shrink-0"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>

              {/* Quick Suggestion Chips */}
              <div className="flex items-center gap-2 flex-wrap text-xs text-[#6A5A63]">
                <span className="font-bold text-[#6B2D5C] uppercase tracking-wider text-[10px] sm:text-[11px] font-sans">
                  Quick Search:
                </span>
                {headerConfig.searchSettings.quickSearchChips.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      if (tag === 'All Products') {
                        setSearchOpen(false)
                        router.push('/products')
                      } else {
                        setSearchQuery(tag)
                      }
                    }}
                    className="px-3 py-1 rounded-full bg-white hover:bg-[#E8C4D4]/30 hover:text-[#6B2D5C] border border-[#E8C4D4]/70 text-[#2B1822] text-xs font-medium transition-colors cursor-pointer font-sans"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Results or Recommendations */}
              <div className="pt-2 border-t border-[#E8C4D4]/60">
                {searchQuery.trim() ? (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#6A5A63] font-sans">
                        {searchResults.length} result{searchResults.length === 1 ? '' : 's'} found
                      </p>
                      <Link
                        href={`/products?search=${encodeURIComponent(searchQuery)}`}
                        onClick={() => setSearchOpen(false)}
                        className="text-xs font-bold text-[#6B2D5C] hover:underline flex items-center gap-1 font-sans"
                      >
                        View in catalog <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {searchResults.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                        {searchResults.map((item) => (
                          <Link
                            key={item.slug}
                            href={`/products/${item.slug}`}
                            onClick={() => {
                              setSearchOpen(false)
                              setSearchQuery('')
                            }}
                            className="flex items-center gap-3 p-3 rounded-2xl bg-white hover:bg-[#E8C4D4]/20 border border-[#E8C4D4]/60 hover:border-[#6B2D5C]/40 transition-all group"
                          >
                            <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#FBF6F8] shrink-0 border border-[#E8C4D4]/60">
                              <Image
                                src={item.image}
                                alt={item.title}
                                fill
                                sizes="56px"
                                className="object-cover group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B2D5C] font-sans">
                                {item.category}
                              </span>
                              <p className="text-xs sm:text-sm font-bold text-[#2B1822] truncate group-hover:text-[#6B2D5C] transition-colors font-sans">
                                {item.title}
                              </p>
                              <p className="text-xs font-bold text-[#2B1822] mt-0.5 font-sans">
                                {formatPrice(item.price)}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-sm text-[#6A5A63] font-medium font-sans">
                          No products matched &ldquo;{searchQuery}&rdquo;.
                        </p>
                        <Link
                          href="/products"
                          onClick={() => setSearchOpen(false)}
                          className="inline-block mt-2.5 text-xs font-bold text-[#6B2D5C] hover:underline font-sans"
                        >
                          Explore all hair care products →
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6A5A63] mb-2.5 font-sans">
                      Featured Hair Care Essentials
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {featuredProducts.map((item) => (
                        <Link
                          key={item.slug}
                          href={`/products/${item.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl bg-white hover:bg-[#E8C4D4]/20 border border-[#E8C4D4]/60 hover:border-[#6B2D5C]/40 transition-all group"
                        >
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#FBF6F8] shrink-0 border border-[#E8C4D4]/60">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              sizes="48px"
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-bold text-[#6B2D5C] uppercase tracking-wider font-sans">
                              {item.category}
                            </span>
                            <p className="text-xs font-bold text-[#2B1822] truncate group-hover:text-[#6B2D5C] transition-colors font-sans">
                              {item.title}
                            </p>
                            <p className="text-xs font-bold text-[#2B1822] mt-0.5 font-sans">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Click outside to dismiss */}
          <div
            className="flex-1 cursor-pointer"
            onClick={() => {
              setSearchOpen(false)
              setSearchQuery('')
            }}
          />
        </div>
      )}
    </>
  )
}
