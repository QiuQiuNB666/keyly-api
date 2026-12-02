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
import { create } from 'zustand'

/**
 * Keyly API · Halden navbar: on the home page the navbar's call-to-action pill
 * pops in once the pinned statement is 40% revealed. The home page writes the
 * flag from its scroll handler; the public header reads it.
 */
type HaldenNavState = {
  ctaOn: boolean
  setCtaOn: (on: boolean) => void
}

export const useHaldenNavStore = create<HaldenNavState>()((set) => ({
  ctaOn: false,
  setCtaOn: (ctaOn) => set({ ctaOn }),
}))
