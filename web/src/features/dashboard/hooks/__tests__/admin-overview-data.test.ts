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

import { CHANNEL_STATUS } from '@/features/channels/constants'
import type { Channel } from '@/features/channels/types'

import {
  summarizeAdminUsage,
  summarizeChannels,
} from '../use-admin-overview-data'

// 2026-12-01 15:00 local time
const now = new Date(2026, 11, 1, 15, 0, 0)
const todayStart = Math.floor(new Date(2026, 11, 1).getTime() / 1000)
const DAY = 86400

it('buckets hourly rows into seven local days with today last', () => {
  const summary = summarizeAdminUsage(
    [
      {
        model_name: 'model-a',
        created_at: todayStart + 3600,
        count: 5,
        quota: 100,
      },
      {
        model_name: 'model-b',
        created_at: todayStart + 7200,
        count: 1,
        quota: 300,
      },
      {
        model_name: 'model-a',
        created_at: todayStart - DAY + 60,
        count: 2,
        quota: 40,
      },
      {
        model_name: 'model-a',
        created_at: todayStart - 6 * DAY,
        count: 4,
        quota: 8,
      },
    ],
    now
  )
  expect(summary.days.map((d) => d.count)).toEqual([4, 0, 0, 0, 0, 2, 6])
  expect(summary.weekCount).toBe(12)
  expect(summary.todayCount).toBe(6)
  expect(summary.todayQuota).toBe(400)
})

it('ranks models by calls for the week and keeps today separate', () => {
  const summary = summarizeAdminUsage(
    [
      {
        model_name: 'model-a',
        created_at: todayStart - DAY,
        count: 9,
        quota: 9,
      },
      {
        model_name: 'model-b',
        created_at: todayStart + 10,
        count: 3,
        quota: 30,
      },
    ],
    now
  )
  expect(summary.weekModels.map((m) => m.model)).toEqual(['model-a', 'model-b'])
  expect(summary.todayModels).toEqual([
    { model: 'model-b', count: 3, quota: 30 },
  ])
})

it('returns zeroed days when there is no usage data', () => {
  const summary = summarizeAdminUsage([], now)
  expect(summary.days).toHaveLength(7)
  expect(summary.weekCount).toBe(0)
  expect(summary.todayModels).toEqual([])
})

it('counts channels by status from the fetched sample and keeps the real total', () => {
  const channel = (id: number, status: number) =>
    ({ id, status, name: `c${id}` }) as Channel
  const summary = summarizeChannels(
    [
      channel(1, CHANNEL_STATUS.ENABLED),
      channel(2, CHANNEL_STATUS.ENABLED),
      channel(3, CHANNEL_STATUS.MANUAL_DISABLED),
      channel(4, CHANNEL_STATUS.AUTO_DISABLED),
    ],
    140
  )
  expect(summary).toMatchObject({
    total: 140,
    enabled: 2,
    manualDisabled: 1,
    autoDisabled: 1,
  })
})
