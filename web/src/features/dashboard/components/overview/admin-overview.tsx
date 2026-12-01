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
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { CHANNEL_STATUS } from '@/features/channels/constants'
import { useModelPricingIssueBadge } from '@/features/system-settings/models/pricing-issues'
import { useTopupInfo } from '@/features/wallet/hooks/use-topup-info'
import type { TopupInfo } from '@/features/wallet/types'
import { useStatus } from '@/hooks/use-status'
import { toIntlLocale } from '@/i18n/languages'
import { formatCompactNumber, formatNumber, formatQuota } from '@/lib/format'
import { ROLE } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import {
  ADMIN_OVERVIEW_CHANNEL_SAMPLE,
  type ModelShare,
  useAdminOverviewData,
} from '../../hooks/use-admin-overview-data'

type Data = ReturnType<typeof useAdminOverviewData>

const SEGMENT_STYLES = [
  'bg-primary text-primary-foreground',
  'bg-foreground text-background',
  'border bg-[repeating-linear-gradient(-45deg,var(--border)_0_2px,var(--muted)_2px_10px)] text-foreground',
  'border bg-card text-muted-foreground',
]

function Card(props: {
  title: string
  aside?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        'bg-card flex min-h-0 min-w-0 flex-col rounded-xl border p-5',
        props.className
      )}
    >
      <div className='flex min-h-[30px] items-center gap-2'>
        <h3 className='text-base font-medium'>{props.title}</h3>
        <span className='flex-1' />
        {props.aside}
      </div>
      {props.children}
    </section>
  )
}

function GoLink(props: { to: string; label: string }) {
  return (
    <Link
      to={props.to}
      aria-label={props.label}
      className='text-muted-foreground hover:text-foreground hover:bg-muted grid size-[30px] place-items-center rounded-lg border transition-colors'
    >
      <ArrowUpRight className='size-3.5' aria-hidden='true' />
    </Link>
  )
}

function Quiet(props: { children: ReactNode }) {
  return (
    <p className='text-muted-foreground mt-4 text-sm leading-relaxed'>
      {props.children}
    </p>
  )
}

/** Hello row: date line, today's consumption split by model, three counts. */
function HelloRow(props: { data: Data; locale?: string }) {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.auth.user)
  const hour = props.data.now.getHours()
  let greetingKey = 'Good evening, {{name}}'
  if (hour < 12) greetingKey = 'Good morning, {{name}}'
  else if (hour < 18) greetingKey = 'Good afternoon, {{name}}'
  const usage = props.data.usage.data
  const todayModels = usage?.todayModels.filter((m) => m.quota > 0) ?? []
  const todayQuota = usage?.todayQuota ?? 0
  const top = todayModels.slice(0, 3)
  const restQuota = todayModels.slice(3).reduce((s, m) => s + m.quota, 0)
  const segments: ModelShare[] =
    restQuota > 0
      ? [...top, { model: t('Other'), count: 0, quota: restQuota }]
      : top
  const dateLine = new Intl.DateTimeFormat(props.locale, {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(props.data.now)
  const channels = props.data.channels.data

  return (
    <section className='flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-12'>
      <div className='min-w-0 lg:flex-[3]'>
        <h1 className='text-[28px] leading-tight font-semibold tracking-[-0.025em] sm:text-[40px]'>
          {t(greetingKey, { name: user?.display_name || user?.username })}
        </h1>
        <p className='text-muted-foreground mt-1.5 text-[13px]'>
          {dateLine} · {t('Usage from the last 7 days of call statistics')}
        </p>
        {usage && segments.length > 0 && (
          <>
            <p className='mt-4 text-xs font-medium'>
              {t("Today's consumption by model")}{' '}
              <span className='text-muted-foreground font-normal'>
                {formatQuota(todayQuota)}
              </span>
            </p>
            <div className='mt-2 flex gap-1'>
              {segments.map((seg, index) => {
                const pct = Math.round((seg.quota / todayQuota) * 100)
                return (
                  <div
                    key={seg.model}
                    className='min-w-[64px]'
                    style={{ flex: seg.quota }}
                  >
                    <div className='mb-1.5 truncate text-xs'>
                      {seg.model}
                      <span className='text-muted-foreground ms-1 font-mono'>
                        {pct}%
                      </span>
                    </div>
                    <div
                      className={cn(
                        'flex h-[30px] items-center truncate rounded-lg px-3 text-xs',
                        SEGMENT_STYLES[index]
                      )}
                    >
                      {formatQuota(seg.quota)}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
        {usage && segments.length === 0 && (
          <p className='text-muted-foreground mt-4 text-sm'>
            {t('No consumption yet today.')}
          </p>
        )}
      </div>
      <div className='grid grid-cols-3 gap-4 lg:flex-[2] lg:gap-6'>
        {props.data.users.data != null && (
          <Stat
            label={t('Users')}
            value={formatNumber(props.data.users.data, props.locale)}
            note={t('Registered accounts')}
          />
        )}
        {channels && (
          <Stat
            label={t('Channels')}
            value={formatNumber(channels.enabled, props.locale)}
            suffix={` / ${formatNumber(channels.total, props.locale)}`}
            note={t('Enabled / all')}
          />
        )}
        {usage && (
          <Stat
            label={t('Requests')}
            value={formatCompactNumber(usage.todayCount, props.locale)}
            note={t('Today')}
          />
        )}
      </div>
    </section>
  )
}

function Stat(props: {
  label: string
  value: string
  suffix?: string
  note: string
}) {
  return (
    <div className='flex min-w-0 flex-col items-start lg:items-end'>
      <span className='text-muted-foreground bg-muted mb-2 rounded-md px-1.5 py-0.5 text-[11px]'>
        {props.label}
      </span>
      <span className='text-3xl leading-none font-semibold tracking-[-0.03em] tabular-nums lg:text-[40px]'>
        {props.value}
        {props.suffix && (
          <span className='text-muted-foreground text-base font-medium tracking-normal lg:text-lg'>
            {props.suffix}
          </span>
        )}
      </span>
      <span className='mt-1.5 truncate text-xs'>{props.note}</span>
    </div>
  )
}

function RequestsCard(props: { data: Data; locale?: string }) {
  const { t } = useTranslation()
  const usage = props.data.usage.data
  const max = Math.max(1, ...(usage?.days.map((d) => d.count) ?? [1]))
  const dayLabel = new Intl.DateTimeFormat(props.locale, { weekday: 'narrow' })
  return (
    <Card
      title={t('Requests')}
      aside={<GoLink to='/dashboard/models' label={t('Dashboard')} />}
    >
      {!usage && <Quiet>{t('Call statistics are unavailable.')}</Quiet>}
      {usage && (
        <>
          <div className='mt-3 text-[34px] leading-none font-semibold tracking-[-0.02em] tabular-nums'>
            {formatCompactNumber(usage.weekCount, props.locale)}
            <span className='text-muted-foreground ms-1 text-sm font-normal tracking-normal'>
              {t('Last 7 days')}
            </span>
          </div>
          <p className='text-muted-foreground mt-1.5 text-xs'>
            {t('Daily average {{value}}', {
              value: formatCompactNumber(usage.weekCount / 7, props.locale),
            })}
          </p>
          <div className='mt-3 flex min-h-[120px] flex-1 items-end gap-2.5 pt-7'>
            {usage.days.map((day, index) => {
              const today = index === usage.days.length - 1
              const h = Math.max(2, Math.round((day.count / max) * 100))
              return (
                <div
                  key={day.start}
                  className='flex h-full flex-1 flex-col items-center gap-1.5'
                >
                  <div className='relative flex w-full flex-1 items-end'>
                    {today && (
                      <span
                        className='bg-primary text-primary-foreground absolute left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap tabular-nums'
                        style={{ bottom: `calc(${h}% + 6px)` }}
                      >
                        {formatNumber(day.count, props.locale)}
                      </span>
                    )}
                    <i
                      className={cn(
                        'block w-full rounded-md',
                        today ? 'bg-primary' : 'bg-foreground'
                      )}
                      style={{ height: `${h}%` }}
                    />
                  </div>
                  <span className='text-muted-foreground text-[11px]'>
                    {today
                      ? t('Today')
                      : dayLabel.format(new Date(day.start * 1000))}
                  </span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </Card>
  )
}

function SuccessRing(props: { rate: number }) {
  const r = 62
  const c = 80
  const circumference = 2 * Math.PI * r
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * 2 * Math.PI - Math.PI / 2
    return {
      x1: c + (r + 9) * Math.cos(a),
      y1: c + (r + 9) * Math.sin(a),
      x2: c + (r + 14) * Math.cos(a),
      y2: c + (r + 14) * Math.sin(a),
    }
  })
  return (
    <svg width='176' height='176' viewBox='-8 -8 176 176' aria-hidden='true'>
      <circle
        cx={c}
        cy={c}
        r={r}
        fill='none'
        className='stroke-muted'
        strokeWidth='10'
      />
      <circle
        cx={c}
        cy={c}
        r={r}
        fill='none'
        className='stroke-primary'
        strokeWidth='10'
        strokeLinecap='round'
        strokeDasharray={`${(circumference * Math.min(100, props.rate)) / 100} ${circumference}`}
        transform={`rotate(-90 ${c} ${c})`}
      />
      {ticks.map((tick) => (
        <line
          key={`${tick.x1}-${tick.y1}`}
          {...tick}
          className='stroke-border'
          strokeWidth='1.2'
          strokeLinecap='round'
        />
      ))}
    </svg>
  )
}

function SuccessCard(props: { data: Data; locale?: string }) {
  const { t } = useTranslation()
  const res = props.data.perf.data
  const summary = res?.success ? res.data.summary : null
  return (
    <Card title={t('Success rate')}>
      {!summary && (
        <Quiet>{t('No performance data in the last 24 hours.')}</Quiet>
      )}
      {summary && (
        <>
          <div className='relative grid flex-1 place-items-center'>
            <SuccessRing rate={summary.success_rate} />
            <div className='absolute text-center'>
              <div className='text-2xl font-semibold tabular-nums'>
                {summary.success_rate.toFixed(2)}%
              </div>
              <div className='text-muted-foreground mt-0.5 text-[11px]'>
                {t('Last 24 hours')}
              </div>
            </div>
          </div>
          <div className='flex justify-between gap-2 text-xs'>
            <span className='text-muted-foreground flex flex-col gap-0.5'>
              {t('Average latency')}
              <b className='text-foreground font-mono text-[13px] font-medium'>
                {formatNumber(summary.avg_latency_ms, props.locale)} ms
              </b>
            </span>
            <span className='text-muted-foreground flex flex-col items-end gap-0.5'>
              {t('Throughput')}
              <b className='text-foreground font-mono text-[13px] font-medium'>
                {formatNumber(summary.avg_tps, props.locale)} tok/s
              </b>
            </span>
          </div>
        </>
      )}
    </Card>
  )
}

const CHANNEL_DOT: Record<number, string> = {
  [CHANNEL_STATUS.ENABLED]: 'bg-success',
  [CHANNEL_STATUS.MANUAL_DISABLED]: 'bg-muted-foreground/40',
  [CHANNEL_STATUS.AUTO_DISABLED]: 'bg-destructive',
}

function ChannelsCard(props: { data: Data; locale?: string }) {
  const { t } = useTranslation()
  const channels = props.data.channels.data
  return (
    <Card
      title={t('Channels')}
      aside={<GoLink to='/channels' label={t('Channels')} />}
    >
      {!channels && <Quiet>{t('Channel list is unavailable.')}</Quiet>}
      {channels && channels.total === 0 && (
        <Quiet>
          {t('No channels yet. Add one so users can call models.')}{' '}
          <Link
            to='/channels'
            className='text-primary underline-offset-4 hover:underline'
          >
            {t('Go to channels')}
          </Link>
        </Quiet>
      )}
      {channels && channels.total > 0 && (
        <ul className='mt-2.5'>
          {channels.sampled.slice(0, 5).map((channel) => (
            <li
              key={channel.id}
              className='flex h-10 items-center gap-2.5 border-b text-[13px] last:border-b-0'
            >
              <span
                className={cn(
                  'size-[7px] shrink-0 rounded-full',
                  CHANNEL_DOT[channel.status] ?? 'bg-muted-foreground/40'
                )}
                aria-hidden='true'
              />
              <span className='min-w-0 flex-1 truncate'>{channel.name}</span>
              <span className='text-muted-foreground font-mono text-xs'>
                {channel.response_time > 0
                  ? `${formatNumber(channel.response_time / 1000, props.locale)} s`
                  : '—'}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

type TodoItem = { key: string; title: string; note: string; to: string }

function TodoCard(props: {
  data: Data
  locale?: string
  topupInfo: TopupInfo | null
}) {
  const { t } = useTranslation()
  const isRoot = useAuthStore((s) => s.auth.user?.role === ROLE.SUPER_ADMIN)
  const pricingBadge = useModelPricingIssueBadge()
  const topupInfo = props.topupInfo
  const channels = props.data.channels.data
  const items: TodoItem[] = []
  if (channels && channels.autoDisabled > 0) {
    items.push({
      key: 'auto-disabled',
      title: t('{{n}} channels were auto-disabled', {
        n: channels.autoDisabled,
      }),
      note: t('Test them, then enable them again.'),
      to: '/channels',
    })
  }
  if (channels && channels.total === 0) {
    items.push({
      key: 'no-channel',
      title: t('No channels yet'),
      note: t('Requests fail until at least one channel is enabled.'),
      to: '/channels',
    })
  }
  if (isRoot && pricingBadge) {
    items.push({
      key: 'pricing',
      title: t('{{n}} models need a price', { n: pricingBadge }),
      note: t('Unpriced task models cannot be billed.'),
      to: '/system-settings/billing/model-pricing',
    })
  }
  if (isRoot && topupInfo?.payment_compliance_confirmed === false) {
    items.push({
      key: 'compliance',
      title: t('Payment compliance not confirmed'),
      note: t('Top-up, redemption codes and referral rewards stay locked.'),
      to: '/system-settings/billing/payment',
    })
  }

  return (
    <section className='bg-card flex min-h-0 flex-col rounded-xl border p-5 lg:row-span-2'>
      <div className='flex items-baseline justify-between'>
        <h3 className='text-base font-medium'>{t('Needs attention')}</h3>
        <span className='text-[34px] leading-none font-semibold tracking-[-0.02em] tabular-nums'>
          {formatNumber(items.length, props.locale)}
        </span>
      </div>
      <p className='text-muted-foreground mt-2 text-xs leading-relaxed'>
        {t('Built from channel status, model pricing and payment settings.')}
      </p>
      <div className='bg-foreground text-background mt-4 flex min-h-0 flex-1 flex-col rounded-xl p-4'>
        {items.length === 0 && (
          <p className='text-background/60 text-sm'>
            {t('Nothing needs your attention right now.')}
          </p>
        )}
        {items.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className='border-background/10 group flex items-center gap-3 border-b py-3 last:border-b-0'
          >
            <span className='min-w-0 flex-1'>
              <span className='block truncate text-[13.5px]'>{item.title}</span>
              <span className='text-background/50 mt-0.5 block text-[11.5px]'>
                {item.note}
              </span>
            </span>
            <ChevronRight
              className='text-background/40 group-hover:text-background size-4 shrink-0'
              aria-hidden='true'
            />
          </Link>
        ))}
      </div>
    </section>
  )
}

function SystemStatusCard(props: { topupInfo: TopupInfo | null }) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const topupInfo = props.topupInfo
  const isRoot = useAuthStore((s) => s.auth.user?.role === ROLE.SUPER_ADMIN)
  if (!status) return null
  const rows: { label: string; on: boolean; to: string }[] = [
    {
      label: t('Registration'),
      on: status.register_enabled !== false,
      to: '/system-settings/auth/basic-auth',
    },
    {
      label: t('Email verification'),
      on: status.email_verification === true,
      to: '/system-settings/auth/basic-auth',
    },
    {
      label: t('Bot protection'),
      on: status.turnstile_check === true,
      to: '/system-settings/auth/bot-protection',
    },
  ]
  if (topupInfo) {
    rows.push(
      {
        label: t('Online top-up'),
        on: topupInfo.enable_online_topup === true,
        to: '/system-settings/billing/payment',
      },
      {
        label: t('Redemption codes'),
        on:
          topupInfo.enable_redemption !== false &&
          topupInfo.payment_compliance_confirmed !== false,
        to: '/system-settings/billing/payment',
      }
    )
  }
  return (
    <section className='bg-card flex min-h-0 flex-col overflow-hidden rounded-xl border'>
      <div className='px-5 pt-5 pb-2'>
        <h3 className='text-base font-medium'>{t('System switches')}</h3>
      </div>
      <ul className='min-h-0 flex-1 overflow-y-auto'>
        {rows.map((row) => {
          const body = (
            <>
              <span
                className={cn(
                  'size-[7px] shrink-0 rounded-full',
                  row.on ? 'bg-success' : 'bg-muted-foreground/40'
                )}
                aria-hidden='true'
              />
              <span className='flex-1'>{row.label}</span>
              <span className='text-muted-foreground text-xs'>
                {row.on ? t('On') : t('Off')}
              </span>
              {isRoot && (
                <ChevronRight
                  className='text-muted-foreground size-4'
                  aria-hidden='true'
                />
              )}
            </>
          )
          return (
            <li key={row.label} className='border-t first:border-t-0'>
              {isRoot ? (
                <Link
                  to={row.to}
                  className='hover:bg-muted/60 flex items-center gap-2.5 px-5 py-3 text-sm transition-colors'
                >
                  {body}
                </Link>
              ) : (
                <div className='flex items-center gap-2.5 px-5 py-3 text-sm'>
                  {body}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function ModelUsageCard(props: { data: Data; locale?: string }) {
  const { t } = useTranslation()
  const usage = props.data.usage.data
  const models = usage?.weekModels.slice(0, 5) ?? []
  const max = Math.max(1, ...models.map((m) => m.count))
  const total = usage?.weekCount ?? 0
  return (
    <Card
      title={t('Model usage, last 7 days')}
      aside={<GoLink to='/dashboard/models' label={t('Dashboard')} />}
      className='lg:col-span-2'
    >
      {models.length === 0 && (
        <Quiet>{t('No calls in the last 7 days.')}</Quiet>
      )}
      {models.length > 0 && (
        <div className='mt-4 flex flex-1 flex-col justify-between gap-3'>
          {models.map((model, index) => (
            <div
              key={model.model}
              className='grid grid-cols-[minmax(0,1fr)_56px_40px] items-center gap-3 text-[13px] sm:grid-cols-[184px_minmax(0,1fr)_64px_44px]'
            >
              <span className='truncate font-mono text-[12.5px]'>
                {model.model}
              </span>
              <span className='relative hidden h-[26px] sm:block'>
                <span
                  className={cn(
                    'absolute inset-y-0 left-0 rounded-md',
                    index === 0 ? 'bg-primary' : 'bg-muted-foreground/25'
                  )}
                  style={{ width: `${(model.count / max) * 100}%` }}
                />
              </span>
              <span className='text-end font-mono text-xs'>
                {formatCompactNumber(model.count, props.locale)}
              </span>
              <span className='text-muted-foreground text-end font-mono text-xs'>
                {total > 0 ? Math.round((model.count / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

/**
 * Keyly API admin overview (direction B "顶栏 + 拼格"): a hello row and a
 * 4×2 tile grid, every number read from existing admin APIs. Tiles whose
 * source is unavailable say so instead of showing a made-up value.
 */
export function AdminOverview() {
  const { t, i18n } = useTranslation()
  const { topupInfo } = useTopupInfo()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const data = useAdminOverviewData()
  const channelNote =
    data.channels.data &&
    data.channels.data.total > ADMIN_OVERVIEW_CHANNEL_SAMPLE
  return (
    <div className='flex flex-col gap-4'>
      <HelloRow data={data} locale={locale} />
      <div className='grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-[300px_300px]'>
        <RequestsCard data={data} locale={locale} />
        <SuccessCard data={data} locale={locale} />
        <ChannelsCard data={data} locale={locale} />
        <TodoCard data={data} locale={locale} topupInfo={topupInfo} />
        <SystemStatusCard topupInfo={topupInfo} />
        <ModelUsageCard data={data} locale={locale} />
      </div>
      {channelNote && (
        <p className='text-muted-foreground text-xs'>
          {t('Channel counts use the first {{n}} channels.', {
            n: ADMIN_OVERVIEW_CHANNEL_SAMPLE,
          })}
        </p>
      )}
    </div>
  )
}
