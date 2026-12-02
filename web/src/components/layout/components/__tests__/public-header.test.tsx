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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'

import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useHaldenNavStore } from '@/stores/halden-nav-store'

import { PublicHeader } from '../public-header'

afterEach(() => {
  useHaldenNavStore.setState({ ctaOn: false })
})

async function renderHeader(revealCta: boolean) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, { system_name: 'Keyly API' })
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => <PublicHeader revealCta={revealCta} />,
    }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
  return screen.findByRole('banner')
}

test('on the home page the call-to-action pill stays hidden until the statement pops it', async () => {
  const header = await renderHeader(true)
  expect(header).not.toHaveClass('on')
  expect(screen.queryByRole('link', { name: 'Sign up free' })).toBeNull()

  act(() => useHaldenNavStore.getState().setCtaOn(true))

  expect(header).toHaveClass('on')
  // Signed out: the pill matches the hero button.
  expect(screen.getByRole('link', { name: 'Sign up free' })).toHaveAttribute(
    'href',
    '/sign-up'
  )
})

test('on other pages the call-to-action pill is shown from the start', async () => {
  const header = await renderHeader(false)
  expect(header).toHaveClass('on')
  expect(screen.getByRole('link', { name: 'Sign up free' })).toBeVisible()
})

test('the redeem-code links (navbar and phone menu) open Keyly in a new tab', async () => {
  await renderHeader(false)
  const links = screen.getAllByRole('link', { name: 'Buy redeem codes' })
  expect(links).toHaveLength(2)
  for (const link of links) {
    expect(link).toHaveAttribute('href', 'https://keylyai.com')
    expect(link).toHaveAttribute('target', '_blank')
  }
})
