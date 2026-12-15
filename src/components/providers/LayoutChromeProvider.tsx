'use client'

import React, { createContext, useContext } from 'react'
import { DEFAULT_FOOTER, type LayoutPolicyLink } from '@/lib/cms/layout-defaults'

interface LayoutChromeContextValue {
  policyNavHeading: string
  policyLinks: LayoutPolicyLink[]
}

const LayoutChromeContext = createContext<LayoutChromeContextValue>({
  policyNavHeading: DEFAULT_FOOTER.policyNavHeading,
  policyLinks: DEFAULT_FOOTER.policyLinks,
})

export function LayoutChromeProvider({
  policyNavHeading,
  policyLinks,
  children,
}: {
  policyNavHeading?: string
  policyLinks?: LayoutPolicyLink[]
  children: React.ReactNode
}) {
  return (
    <LayoutChromeContext.Provider
      value={{
        policyNavHeading: policyNavHeading || DEFAULT_FOOTER.policyNavHeading,
        policyLinks: policyLinks && policyLinks.length > 0 ? policyLinks : DEFAULT_FOOTER.policyLinks,
      }}
    >
      {children}
    </LayoutChromeContext.Provider>
  )
}

export function useLayoutChrome() {
  return useContext(LayoutChromeContext)
}
