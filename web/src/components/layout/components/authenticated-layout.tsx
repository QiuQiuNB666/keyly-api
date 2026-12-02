/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useLayoutEffect } from 'react'

import { CommandMenu } from '@/components/command-menu'
import { AnimatedOutlet } from '@/components/page-transition'
import { SkipToMain } from '@/components/skip-to-main'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { getCookie } from '@/lib/cookies'
import { ROLE } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import { AdminShellContext } from '../admin-shell-context'
import { AdminShellHeader } from './admin-shell-header'
import { AppHeader } from './app-header'
import { AppSidebar } from './app-sidebar'
import { BalanceAlertBanner } from './balance-alert-banner'
import { MobileBottomNav } from './mobile-bottom-nav'

/**
 * Keyly API: buyer-facing pages use the Halden tokens (theme.css). While the
 * admin console is mounted, <html> carries `keyly-admin-shell` so the admin
 * pages — and their dialogs/menus portalled to <body> — keep the direction-B
 * look. A layout effect, so the class is set before the first admin paint.
 */
function AdminShellRootClass() {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add('keyly-admin-shell')
    return () => root.classList.remove('keyly-admin-shell')
  }, [])
  return null
}

type AuthenticatedLayoutProps = {
  children?: React.ReactNode
}

export function AuthenticatedLayout(props: AuthenticatedLayoutProps) {
  const defaultOpen = getCookie('sidebar_state') !== 'false'
  const signedIn = useAuthStore((s) => !!s.auth.user)
  const isBuyer = useAuthStore((s) => (s.auth.user?.role ?? 0) < ROLE.ADMIN)
  // Unmount pages on sign-out, otherwise their queries refetch and toast "Session expired!" / "invalid access token"
  if (!signedIn) return null

  // Keyly API: admins get the direction-B console (status bar + text nav,
  // no sidebar). SidebarProvider stays mounted so shared components that read
  // sidebar context keep working.
  if (!isBuyer) {
    return (
      <AdminShellContext.Provider value>
        <AdminShellRootClass />
        <LayoutProvider>
          <SearchProvider>
            <SidebarProvider
              defaultOpen={false}
              className='keyly-admin bg-muted h-svh min-h-0 flex-col'
            >
              <SkipToMain />
              <AdminShellHeader />
              <SidebarInset className='bg-muted @container/content min-h-0 flex-1 overflow-hidden'>
                <BalanceAlertBanner />
                {props.children ?? <AnimatedOutlet />}
              </SidebarInset>
            </SidebarProvider>
            <CommandMenu />
          </SearchProvider>
        </LayoutProvider>
      </AdminShellContext.Provider>
    )
  }

  return (
    <LayoutProvider>
      <SearchProvider>
        <SidebarProvider defaultOpen={defaultOpen} className='flex-col'>
          <SkipToMain />
          <AppHeader />
          <div className='flex min-h-0 w-full flex-1'>
            <AppSidebar />
            <SidebarInset
              className={cn(
                '@container/content',
                'h-[calc(100svh-var(--app-header-height,0px))]',
                'min-h-0 overflow-hidden',
                // Keyly API: room for the buyer bottom tab bar on phones
                isBuyer && 'pb-14 md:pb-0',
                'peer-data-[variant=inset]:h-[calc(100svh-var(--app-header-height,0px)-(var(--spacing)*4))]'
              )}
            >
              <BalanceAlertBanner />
              {props.children ?? <AnimatedOutlet />}
            </SidebarInset>
          </div>
        </SidebarProvider>
        {isBuyer && <MobileBottomNav />}
        <CommandMenu />
      </SearchProvider>
    </LayoutProvider>
  )
}
