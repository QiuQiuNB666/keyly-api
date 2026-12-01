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
import type { NavGroup, NavLink } from '../types'

/**
 * Entries shown directly in the admin top nav, in this order. Everything else
 * the user may open (playground, wallet, profile, plugins, …) sits under
 * "More", so no destination from the old sidebar is lost.
 */
const PRIMARY_ADMIN_URLS = [
  '/dashboard/overview',
  '/dashboard/models',
  '/channels',
  '/models/metadata',
  '/users',
  '/redemption-codes',
  '/keys',
  '/usage-logs/common',
  '/system-settings/site',
] as const

export type AdminNavEntry = NavLink & { active: boolean }

function isNavLinkActive(item: NavLink, pathname: string): boolean {
  const prefixes = [item.url, ...(item.activeUrls ?? [])].map(String)
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

export function splitAdminNav(groups: NavGroup[], pathname: string) {
  const links: AdminNavEntry[] = []
  const moreGroups: { id: string; title: string; items: AdminNavEntry[] }[] = []
  let hasChatPresets = false

  for (const group of groups) {
    const rest: AdminNavEntry[] = []
    for (const item of group.items) {
      if (item.type === 'chat-presets') {
        hasChatPresets = true
        continue
      }
      if (item.items) continue
      const entry = { ...item, active: isNavLinkActive(item, pathname) }
      if (
        (PRIMARY_ADMIN_URLS as readonly string[]).includes(String(item.url))
      ) {
        links.push(entry)
      } else rest.push(entry)
    }
    if (rest.length > 0) {
      moreGroups.push({
        id: group.id ?? group.title,
        title: group.title,
        items: rest,
      })
    }
  }

  links.sort(
    (a, b) =>
      (PRIMARY_ADMIN_URLS as readonly string[]).indexOf(String(a.url)) -
      (PRIMARY_ADMIN_URLS as readonly string[]).indexOf(String(b.url))
  )
  return { links, moreGroups, hasChatPresets }
}
