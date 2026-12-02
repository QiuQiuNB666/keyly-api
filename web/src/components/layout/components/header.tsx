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
import { SidebarTrigger } from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

import { useAdminShell } from '../admin-shell-context'

type HeaderProps = React.HTMLAttributes<HTMLElement>

export function Header({ className, children, ...props }: HeaderProps) {
  // Keyly API (Halden): in the buyer console the bar is the design's white
  // pill navbar floating over the page (height from --app-header-height).
  const admin = useAdminShell()
  return (
    <header
      className={cn(
        'sticky top-0 z-40 h-[var(--app-header-height,3rem)] w-full shrink-0 bg-transparent',
        !admin && 'px-2 py-2 sm:px-3',
        className
      )}
      {...props}
    >
      <div
        className={cn(
          'flex h-full items-center gap-1.5 px-2 sm:gap-2 sm:px-3',
          !admin &&
            'rounded-full bg-white pr-2 pl-2.5 shadow-[0_1px_0_rgba(8,47,73,0.04),0_10px_30px_-18px_rgba(8,47,73,0.25)] ring-1 ring-[rgba(8,47,73,0.06)] sm:pr-2.5 sm:pl-3'
        )}
      >
        <SidebarTrigger variant='ghost' className='size-8' />
        {children}
      </div>
    </header>
  )
}
