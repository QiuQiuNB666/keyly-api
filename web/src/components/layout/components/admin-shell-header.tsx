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
import { useQuery } from '@tanstack/react-query'
import { Link, useLocation } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { ConfigDrawer } from '@/components/config-drawer'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationPopover } from '@/components/notification-popover'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { Search } from '@/components/search'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getChannels } from '@/features/channels/api'
import { useChatPresetLauncher } from '@/features/chat/hooks/use-chat-preset-launcher'
import { useModelPricingIssueBadge } from '@/features/system-settings/models/pricing-issues'
import { useMediaQuery } from '@/hooks'
import { useNotifications } from '@/hooks/use-notifications'
import { useRootNavGroups } from '@/hooks/use-sidebar-view'
import { useStatus } from '@/hooks/use-status'
import { useSystemConfig } from '@/hooks/use-system-config'
import { toIntlLocale } from '@/i18n/languages'
import { formatNumber } from '@/lib/format'
import { getRoleLabelKey } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import { type AdminNavEntry, splitAdminNav } from '../lib/admin-nav'
import { DropdownPresetItem } from './chat-presets-item'

function AdminChatPresetsSubmenu() {
  const { t } = useTranslation()
  const { visiblePresets, loadingPresetId, handleOpenExternal } =
    useChatPresetLauncher()
  if (visiblePresets.length === 0) return null
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>{t('Chat')}</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        {visiblePresets.map((preset) => (
          <DropdownPresetItem
            key={preset.id}
            preset={preset}
            loading={loadingPresetId === preset.id}
            onOpen={handleOpenExternal}
          />
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}

function AdminMoreMenu(props: {
  groups: { id: string; title: string; items: AdminNavEntry[] }[]
  hasChatPresets: boolean
}) {
  const { t } = useTranslation()
  const active = props.groups.some((g) => g.items.some((i) => i.active))
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <button
            type='button'
            className={cn(
              'flex h-8 shrink-0 items-center gap-1 rounded-[7px] px-3.5 text-[13.5px] whitespace-nowrap transition-colors',
              'text-muted-foreground hover:text-foreground focus-visible:ring-ring outline-none focus-visible:ring-2',
              active &&
                'bg-primary text-primary-foreground hover:text-primary-foreground font-medium'
            )}
          />
        }
      >
        {t('More')}
        <ChevronDown className='size-3.5' aria-hidden='true' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='min-w-48'>
        {props.groups.map((group, index) => (
          <DropdownMenuGroup key={group.id}>
            {index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel>{group.title}</DropdownMenuLabel>
            {group.id === 'chat' && props.hasChatPresets && (
              <AdminChatPresetsSubmenu />
            )}
            {group.items.map((item) => (
              <DropdownMenuItem
                key={String(item.url)}
                render={<Link to={item.url} />}
                className={cn(item.active && 'font-medium')}
              >
                {item.title}
                {item.badge && (
                  <span className='text-muted-foreground ms-auto text-xs'>
                    {item.badge}
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Enabled / total channel counts for the status bar (two 1-row queries). */
function useChannelCounts() {
  return useQuery({
    queryKey: ['admin-shell', 'channel-counts'],
    queryFn: async () => {
      const [all, enabled] = await Promise.all([
        getChannels({ p: 1, page_size: 1 }),
        getChannels({ p: 1, page_size: 1, status: 'enabled' }),
      ])
      if (!all.success || !enabled.success) return null
      return { total: all.data?.total ?? 0, enabled: enabled.data?.total ?? 0 }
    },
    staleTime: 60 * 1000,
    meta: { errorToast: false },
  })
}

/**
 * Keyly API admin console header (design direction B): a thin status bar
 * with real facts only, then a row of plain-text navigation. Replaces the
 * sidebar for admins; buyers keep the original header + sidebar.
 */
export function AdminShellHeader() {
  const { t, i18n } = useTranslation()
  const pathname = useLocation({ select: (l) => l.pathname })
  const user = useAuthStore((s) => s.auth.user)
  const { status } = useStatus()
  const { logo } = useSystemConfig()
  const notifications = useNotifications()
  const modelPricingBadge = useModelPricingIssueBadge()
  const groups = useRootNavGroups({ modelPricing: modelPricingBadge })
  const nav = useMemo(() => splitAdminNav(groups, pathname), [groups, pathname])
  const channelCounts = useChannelCounts()
  const mobileNavRef = useRef<HTMLElement>(null)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const name = status?.system_name || 'New API'
  const version = status?.version || t('Unknown version')
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)

  // Keep the active entry visible in the horizontally scrolling phone nav.
  useEffect(() => {
    const el = mobileNavRef.current?.querySelector('[aria-current="page"]')
    el?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [pathname, isDesktop])

  const linkClass = (active: boolean) =>
    cn(
      'flex h-8 shrink-0 items-center rounded-[7px] px-3.5 text-[13.5px] whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
      active
        ? 'bg-primary text-primary-foreground font-medium'
        : 'text-muted-foreground hover:text-foreground'
    )

  const navLinks = (
    <>
      {nav.links.map((item) => (
        <Link
          key={String(item.url)}
          to={item.url}
          aria-current={item.active ? 'page' : undefined}
          className={linkClass(item.active)}
        >
          {item.title}
          {item.badge && (
            <span className='ms-1.5 font-mono text-[11px] opacity-70'>
              {item.badge}
            </span>
          )}
        </Link>
      ))}
      {(nav.moreGroups.length > 0 || nav.hasChatPresets) && (
        <AdminMoreMenu
          groups={nav.moreGroups}
          hasChatPresets={nav.hasChatPresets}
        />
      )}
    </>
  )

  const tools = (
    <>
      <Search className='size-9 flex-none px-0 sm:w-9 sm:pe-0 md:w-9 lg:w-9 xl:w-9 [&>kbd]:hidden [&>span]:hidden [&>svg]:start-2.5' />
      <NotificationPopover
        open={notifications.popoverOpen}
        onOpenChange={notifications.setPopoverOpen}
        unreadCount={notifications.unreadCount}
        activeTab={notifications.activeTab}
        onTabChange={notifications.setActiveTab}
        notice={notifications.notice}
        announcements={notifications.announcements}
        loading={notifications.loading}
      />
      <LanguageSwitcher />
      <ConfigDrawer />
      <ProfileDropdown />
    </>
  )

  return (
    <header className='bg-muted z-40 shrink-0' data-slot='admin-shell-header'>
      {/* Status bar (desktop) */}
      <div className='bg-background text-muted-foreground hidden h-[34px] items-center gap-5 border-b px-6 text-xs lg:flex'>
        <span className='truncate'>
          {name} · {t('Admin console')} ·{' '}
          <span className='text-foreground font-mono font-medium'>
            {version}
          </span>
        </span>
        <span className='flex-1' />
        {channelCounts.data && (
          <span>
            {t('Enabled channels')}{' '}
            <span className='text-foreground font-mono font-medium'>
              {formatNumber(channelCounts.data.enabled, locale)}
            </span>{' '}
            / {formatNumber(channelCounts.data.total, locale)}
          </span>
        )}
        {user && (
          <span>
            {user.username} · {t(getRoleLabelKey(user.role))}
          </span>
        )}
      </div>

      {/* Phone / tablet: brand + tools, then a scrolling text nav */}
      {!isDesktop && (
        <div>
          <div className='bg-background flex h-12 items-center gap-1 border-b px-3'>
            <Link
              to='/'
              className='flex min-w-0 items-center gap-2 text-sm font-semibold'
            >
              <img src={logo} alt='' className='size-5 rounded' />
              <span className='truncate'>{name}</span>
              <span className='text-muted-foreground font-normal'>
                {t('Admin console')}
              </span>
            </Link>
            <span className='flex-1' />
            {tools}
          </div>
          <nav
            ref={mobileNavRef}
            aria-label={t('Admin navigation')}
            className='bg-background flex h-11 [scrollbar-width:none] items-center gap-0.5 overflow-x-auto border-b px-2 [&::-webkit-scrollbar]:hidden'
          >
            {navLinks}
          </nav>
        </div>
      )}

      {/* Desktop nav row */}
      {isDesktop && (
        <div className='mx-auto flex h-[72px] max-w-[1400px] items-center gap-2 px-6'>
          <Link
            to='/'
            className='bg-background flex h-10 shrink-0 items-center gap-2 rounded-lg border px-4 text-sm font-semibold'
          >
            <img src={logo} alt='' className='size-5 rounded' />
            {name}
            <span className='text-muted-foreground font-normal'>
              {t('Admin console')}
            </span>
          </Link>
          <span className='flex-1' />
          <nav
            aria-label={t('Admin navigation')}
            className='bg-background flex min-w-0 items-center gap-0.5 rounded-[10px] border p-[3px]'
          >
            {navLinks}
          </nav>
          <div className='bg-background flex h-10 shrink-0 items-center gap-0.5 rounded-lg border px-1'>
            {tools}
          </div>
        </div>
      )}
    </header>
  )
}
