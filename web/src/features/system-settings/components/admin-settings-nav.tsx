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
import { Link, useLocation } from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { SYSTEM_SETTINGS_VIEW } from '@/components/layout/config/system-settings.config'
import type { NavItem } from '@/components/layout/types'
import { useMediaQuery } from '@/hooks'
import { cn } from '@/lib/utils'

import { useModelPricingIssueBadge } from '../models/pricing-issues'

type SectionLink = { title: string; url: string; badge?: string }

function sectionLinks(item: NavItem): SectionLink[] {
  if (!item.items) return []
  return item.items.map((sub) => ({
    title: sub.title,
    url: String(sub.url),
    badge: sub.badge,
  }))
}

/**
 * Keyly API admin (direction B): System Settings sections as an accordion
 * card — one row per area, the current area open with its sections listed.
 * On phones the whole list folds into one row that names the current section.
 * Uses the same registry as the old drill-in sidebar, so every section stays
 * reachable.
 */
export function AdminSettingsNav() {
  const { t } = useTranslation()
  const location = useLocation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const modelPricingBadge = useModelPricingIssueBadge()
  const areas = SYSTEM_SETTINGS_VIEW.getNavGroups(t, {
    modelPricing: modelPricingBadge,
  }).flatMap((group) => group.items)

  const isCurrent = (url: string) =>
    url === location.pathname || url === location.href

  const currentTitle =
    areas.flatMap(sectionLinks).find((link) => isCurrent(link.url))?.title ??
    t('System Settings')

  const list = areas.map((area) => {
    const links = sectionLinks(area)
    const open = links.some((link) => isCurrent(link.url))
    return (
      <details
        key={area.title}
        open={open}
        className='group/area border-t first:border-t-0'
      >
        <summary className='hover:bg-muted/60 flex cursor-pointer list-none items-center gap-2.5 px-5 py-3 text-sm transition-colors [&::-webkit-details-marker]:hidden'>
          <span className={cn('flex-1', open && 'font-medium')}>
            {area.title}
          </span>
          {area.badge && (
            <span className='bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 text-[11px] font-medium'>
              {area.badge}
            </span>
          )}
          <ChevronDown
            className='text-muted-foreground size-4 transition-transform group-open/area:rotate-180'
            aria-hidden='true'
          />
        </summary>
        <div className='flex flex-col ps-9 pe-4 pb-2'>
          {links.map((link) => {
            const current = isCurrent(link.url)
            return (
              <Link
                key={link.url}
                to={link.url}
                aria-current={current ? 'page' : undefined}
                className={cn(
                  'flex h-8 items-center gap-2 rounded-md px-2 text-[13px] transition-colors',
                  current
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span className='flex-1 truncate'>{link.title}</span>
                {link.badge && (
                  <span className='text-[11px] opacity-80'>{link.badge}</span>
                )}
              </Link>
            )
          })}
        </div>
      </details>
    )
  })

  if (isDesktop) {
    return (
      <nav
        aria-label={t('System Settings')}
        className='bg-card min-h-0 overflow-y-auto rounded-xl border lg:h-full'
      >
        {list}
      </nav>
    )
  }

  return (
    <details
      key={location.pathname}
      className='group/settings bg-card rounded-xl border'
    >
      <summary className='flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm [&::-webkit-details-marker]:hidden'>
        <span className='text-muted-foreground'>{t('Section')}</span>
        <span className='flex-1 truncate font-medium'>{currentTitle}</span>
        <ChevronDown
          className='text-muted-foreground size-4 transition-transform group-open/settings:rotate-180'
          aria-hidden='true'
        />
      </summary>
      <nav aria-label={t('System Settings')} className='border-t'>
        {list}
      </nav>
    </details>
  )
}
