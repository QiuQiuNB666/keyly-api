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
import { expect, it } from 'vitest'

import type { NavGroup } from '../../types'
import { splitAdminNav } from '../admin-nav'

const groups: NavGroup[] = [
  {
    id: 'chat',
    title: 'Chat',
    items: [
      { title: 'Playground', url: '/playground' },
      { title: 'Chat', type: 'chat-presets' },
    ],
  },
  {
    id: 'general',
    title: 'General',
    items: [
      { title: 'Overview', url: '/dashboard/overview' },
      { title: 'Usage Logs', url: '/usage-logs/common' },
      { title: 'Audit Logs', url: '/usage-logs/audit' },
    ],
  },
  {
    id: 'admin',
    title: 'Admin',
    items: [
      { title: 'Users', url: '/users' },
      { title: 'Channels', url: '/channels' },
      {
        title: 'System Settings',
        url: '/system-settings/site',
        activeUrls: ['/system-settings'],
      },
    ],
  },
]

it('lists primary admin entries in the fixed nav order and moves the rest under More', () => {
  const nav = splitAdminNav(groups, '/users')
  expect(nav.links.map((l) => l.url)).toEqual([
    '/dashboard/overview',
    '/channels',
    '/users',
    '/usage-logs/common',
    '/system-settings/site',
  ])
  expect(nav.moreGroups.flatMap((g) => g.items.map((i) => i.url))).toEqual([
    '/playground',
    '/usage-logs/audit',
  ])
  expect(nav.hasChatPresets).toBe(true)
})

it('marks System Settings active on any nested settings page', () => {
  const nav = splitAdminNav(groups, '/system-settings/billing/payment')
  const active = nav.links.filter((l) => l.active).map((l) => l.url)
  expect(active).toEqual(['/system-settings/site'])
})

it('does not mark a prefix-sharing sibling as active', () => {
  const nav = splitAdminNav(groups, '/usage-logs/audit')
  expect(nav.links.find((l) => l.url === '/usage-logs/common')?.active).toBe(
    false
  )
  expect(nav.moreGroups[1]?.items[0]?.active).toBe(true)
})

it('drops groups the user cannot see without leaving empty More sections', () => {
  const nav = splitAdminNav([groups[2]], '/channels')
  expect(nav.moreGroups).toEqual([])
  expect(nav.hasChatPresets).toBe(false)
})
