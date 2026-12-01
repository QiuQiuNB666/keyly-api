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
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { AdminShellContext } from '@/components/layout/admin-shell-context'

import { DataTablePage } from '../data-table-page'

const columns = [{ accessorKey: 'id', header: 'ID' }]

function Fixture(props: { rows: { id: number }[] }) {
  const table = useReactTable({
    data: props.rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })
  return (
    <DataTablePage
      table={table}
      columns={columns}
      emptyTitle='Nothing here'
      emptyAction={<button type='button'>Create one</button>}
      toolbar={<input aria-label='Filter rows' />}
      hideMobile
    />
  )
}

it('puts toolbar, table and pagination in one admin card inside the admin shell', () => {
  const { container } = render(
    <AdminShellContext.Provider value>
      <Fixture rows={[{ id: 1 }, { id: 2 }]} />
    </AdminShellContext.Provider>
  )
  const card = container.querySelector('[data-slot="admin-table-card"]')
  expect(card).not.toBeNull()
  expect(card).toContainElement(screen.getByLabelText('Filter rows'))
  expect(card).toContainElement(screen.getByRole('table'))
  expect(card).toContainElement(screen.getByRole('combobox'))
})

it('keeps the empty state and its action inside the admin card', () => {
  const { container } = render(
    <AdminShellContext.Provider value>
      <Fixture rows={[]} />
    </AdminShellContext.Provider>
  )
  const card = container.querySelector('[data-slot="admin-table-card"]')
  expect(card).toContainElement(screen.getByText('Nothing here'))
  expect(card).toContainElement(
    screen.getByRole('button', { name: 'Create one' })
  )
})

it('keeps the buyer layout without the admin card outside the admin shell', () => {
  const { container } = render(<Fixture rows={[{ id: 1 }]} />)
  expect(container.querySelector('[data-slot="admin-table-card"]')).toBeNull()
  expect(screen.getByRole('table')).toBeVisible()
})
