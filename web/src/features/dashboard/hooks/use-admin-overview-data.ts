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
import { useMemo } from 'react'

import { getChannels } from '@/features/channels/api'
import { CHANNEL_STATUS } from '@/features/channels/constants'
import type { Channel } from '@/features/channels/types'
import { getPerfMetricsSummary } from '@/features/performance-metrics/api'
import { getUsers } from '@/features/users/api'

import { getUserQuotaDates } from '../api'
import type { QuotaDataItem } from '../types'

const DAY_SECONDS = 24 * 60 * 60
export const ADMIN_OVERVIEW_DAYS = 7
/** Channels fetched for the status counts and the channel card. */
export const ADMIN_OVERVIEW_CHANNEL_SAMPLE = 100

export type DayBucket = { start: number; count: number; quota: number }
export type ModelShare = { model: string; count: number; quota: number }

export type AdminUsageSummary = {
  days: DayBucket[]
  weekCount: number
  todayCount: number
  todayQuota: number
  todayModels: ModelShare[]
  weekModels: ModelShare[]
}

function startOfLocalDay(date: Date): number {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return Math.floor(d.getTime() / 1000)
}

function groupByModel(items: QuotaDataItem[]): ModelShare[] {
  const map = new Map<string, ModelShare>()
  for (const item of items) {
    const model = item.model_name || '-'
    const entry = map.get(model) ?? { model, count: 0, quota: 0 }
    entry.count += item.count ?? 0
    entry.quota += item.quota ?? 0
    map.set(model, entry)
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
}

/**
 * Buckets hourly quota rows (`/api/data`, all users) into local days and
 * per-model totals. Pure so it can be tested without the network.
 */
export function summarizeAdminUsage(
  items: QuotaDataItem[],
  now: Date
): AdminUsageSummary {
  const todayStart = startOfLocalDay(now)
  const days: DayBucket[] = Array.from(
    { length: ADMIN_OVERVIEW_DAYS },
    (_, index) => ({
      start: todayStart - (ADMIN_OVERVIEW_DAYS - 1 - index) * DAY_SECONDS,
      count: 0,
      quota: 0,
    })
  )
  for (const item of items) {
    let bucket: DayBucket | undefined
    for (const day of days) if (item.created_at >= day.start) bucket = day
    if (!bucket) continue
    bucket.count += item.count ?? 0
    bucket.quota += item.quota ?? 0
  }
  const today = days.at(-1) ?? { start: todayStart, count: 0, quota: 0 }
  return {
    days,
    weekCount: days.reduce((sum, day) => sum + day.count, 0),
    todayCount: today.count,
    todayQuota: today.quota,
    todayModels: groupByModel(
      items.filter((item) => item.created_at >= todayStart)
    ),
    weekModels: groupByModel(items),
  }
}

export type ChannelSummary = {
  total: number
  sampled: Channel[]
  enabled: number
  manualDisabled: number
  autoDisabled: number
}

export function summarizeChannels(
  items: Channel[],
  total: number
): ChannelSummary {
  return {
    total,
    sampled: items,
    enabled: items.filter((c) => c.status === CHANNEL_STATUS.ENABLED).length,
    manualDisabled: items.filter(
      (c) => c.status === CHANNEL_STATUS.MANUAL_DISABLED
    ).length,
    autoDisabled: items.filter((c) => c.status === CHANNEL_STATUS.AUTO_DISABLED)
      .length,
  }
}

/**
 * Real data for the admin overview tiles. Each query is independent: a tile
 * whose query fails or returns nothing hides itself instead of showing a
 * placeholder number.
 */
export function useAdminOverviewData() {
  const now = useMemo(() => new Date(), [])
  const start = startOfLocalDay(now) - (ADMIN_OVERVIEW_DAYS - 1) * DAY_SECONDS
  const end = Math.floor(now.getTime() / 1000)

  const usage = useQuery({
    queryKey: ['admin-overview', 'usage', start],
    queryFn: async () => {
      const res = await getUserQuotaDates(
        { start_timestamp: start, end_timestamp: end, default_time: 'hour' },
        true
      )
      if (!res.success) return null
      return summarizeAdminUsage(res.data ?? [], now)
    },
    staleTime: 60 * 1000,
    meta: { errorToast: false },
  })

  const users = useQuery({
    queryKey: ['admin-overview', 'users-total'],
    queryFn: async () => {
      const res = await getUsers({ p: 1, page_size: 1 })
      return res.success ? (res.data?.total ?? 0) : null
    },
    staleTime: 60 * 1000,
    meta: { errorToast: false },
  })

  const channels = useQuery({
    queryKey: ['admin-overview', 'channels', ADMIN_OVERVIEW_CHANNEL_SAMPLE],
    queryFn: async () => {
      const res = await getChannels({
        p: 1,
        page_size: ADMIN_OVERVIEW_CHANNEL_SAMPLE,
      })
      if (!res.success) return null
      return summarizeChannels(res.data?.items ?? [], res.data?.total ?? 0)
    },
    staleTime: 60 * 1000,
    meta: { errorToast: false },
  })

  const perf = useQuery({
    queryKey: ['admin-overview', 'perf', 24],
    queryFn: async () => getPerfMetricsSummary(24),
    staleTime: 60 * 1000,
    retry: false,
    meta: { errorToast: false },
  })

  return { now, usage, users, channels, perf }
}
