'use client'

import React, { createContext, useContext } from 'react'
import { DEFAULT_FOOTER, type LayoutPolicyLink } from '@/lib/cms/layout-defaults'
import { DEFAULT_UI_COPY, type UiCopyData } from '@/lib/cms/ui-copy-defaults'

interface LayoutChromeContextValue {
  policyNavHeading: string
  policyLinks: LayoutPolicyLink[]
  uiCopy: UiCopyData
}

const LayoutChromeContext = createContext<LayoutChromeContextValue>({
  policyNavHeading: DEFAULT_FOOTER.policyNavHeading,
  policyLinks: DEFAULT_FOOTER.policyLinks,
  uiCopy: DEFAULT_UI_COPY,
})

export function LayoutChromeProvider({
  policyNavHeading,
  policyLinks,
  uiCopy,
  children,
}: {
  policyNavHeading?: string
  policyLinks?: LayoutPolicyLink[]
  uiCopy?: UiCopyData
  children: React.ReactNode
}) {
  return (
    <LayoutChromeContext.Provider
      value={{
        policyNavHeading: policyNavHeading || DEFAULT_FOOTER.policyNavHeading,
        policyLinks: policyLinks && policyLinks.length > 0 ? policyLinks : DEFAULT_FOOTER.policyLinks,
        uiCopy: uiCopy || DEFAULT_UI_COPY,
      }}
    >
      {children}
    </LayoutChromeContext.Provider>
  )
}

export function useLayoutChrome() {
  return useContext(LayoutChromeContext)
}
