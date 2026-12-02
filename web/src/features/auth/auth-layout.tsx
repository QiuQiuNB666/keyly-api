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
import { HaldenGlow } from '@/components/halden-glow'
import { PublicHeader } from '@/components/layout'

type AuthLayoutProps = {
  children: React.ReactNode
}

export function AuthLayout({ children }: AuthLayoutProps) {
  // Keyly API (Halden): the same pill navbar as the public pages and the
  // design's bowl glow at rest behind the form; pill inputs and submit
  // buttons (navy via the buyer tokens).
  return (
    <div className='bg-background relative grid min-h-svh max-w-none overflow-x-clip'>
      <HaldenGlow />
      <PublicHeader />
      <div className='relative z-10 container flex items-center pt-20'>
        <div className='keyly-up mx-auto flex w-full flex-col justify-center space-y-2 px-4 py-8 [animation-delay:240ms] sm:w-[440px] sm:p-8 [&_button[type=submit]]:h-11 [&_button[type=submit]]:rounded-full [&_input:not([type=checkbox])]:h-11 [&_input:not([type=checkbox])]:rounded-full [&_input:not([type=checkbox])]:bg-white [&_input:not([type=checkbox])]:px-5'>
          {children}
        </div>
      </div>
    </div>
  )
}
