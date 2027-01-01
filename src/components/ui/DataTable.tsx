import type { ReactNode } from 'react'
import { useRef } from 'react'
import { HelpTip } from './HelpTip.tsx'
import { useElementWidth } from './useElementWidth.ts'

const INITIAL_WIDTH = 640

export interface Column<Row> {
  id: string
  header: string
  /** Second line of the header, in small print. */
  note?: string
  /** Explanation of the column, shown on demand. */
  help?: string
  /** Left out on phones, when another column already shows its value there. */
  isWideOnly?: boolean
  render: (row: Row) => ReactNode
}

interface Props<Row> {
  caption: string
  columns: readonly Column<Row>[]
  rows: readonly Row[]
  getRowId: (row: Row) => string | number
  /** Width under which each row becomes a list, for tables with long headers. */
  stackBelow?: number
}

/** The first column names the row; the rest hold its values, aligned to the right. */
export function DataTable<Row>({ stackBelow = 0, ...props }: Props<Row>) {
  const containerRef = useRef<HTMLDivElement>(null)
  const width = useElementWidth(containerRef, INITIAL_WIDTH)
  return (
    <div ref={containerRef}>
      {width < stackBelow ? <StackedRows {...props} /> : <WideTable {...props} />}
    </div>
  )
}

type LayoutProps<Row> = Omit<Props<Row>, 'stackBelow'>

function WideTable<Row>({ caption, columns, rows, getRowId }: LayoutProps<Row>) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:-mx-6 sm:px-6">
      <table className="w-full text-[0.8125rem] sm:text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            {columns.map((column, index) => (
              <th
                key={column.id}
                scope="col"
                className={`py-2 align-bottom font-medium ${index === 0 ? 'pr-2 text-left sm:w-full' : 'pl-1.5 text-right sm:pl-3 sm:whitespace-nowrap'} ${column.isWideOnly ? 'max-sm:hidden' : ''}`}
              >
                <ColumnHeader column={column} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowId(row)} className="border-b border-line last:border-0">
              {columns.map(({ id, render, isWideOnly }, index) =>
                index === 0 ? (
                  <th key={id} scope="row" className="py-2.5 pr-2 text-left font-medium">
                    {render(row)}
                  </th>
                ) : (
                  <td
                    key={id}
                    className={`py-2.5 pl-1.5 text-right whitespace-nowrap tabular-nums sm:pl-3 ${isWideOnly ? 'max-sm:hidden' : ''}`}
                  >
                    {render(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function StackedRows<Row>({ caption, columns, rows, getRowId }: LayoutProps<Row>) {
  const [nameColumn, ...valueColumns] = columns
  return (
    <ul aria-label={caption} className="space-y-3 text-sm">
      {rows.map((row) => (
        <li key={getRowId(row)} className="rounded-xl border border-line p-3">
          <div className="font-medium">{nameColumn?.render(row)}</div>
          <dl className="mt-2 divide-y divide-line">
            {valueColumns.map((column) => (
              <div key={column.id} className="flex flex-wrap items-center gap-x-2 py-2">
                <dt className="whitespace-nowrap text-muted">
                  <ColumnHeader column={column} />
                </dt>
                <dd className="ml-auto text-right tabular-nums">{column.render(row)}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  )
}

/** The question mark stays next to the title, never alone on its own line. */
function ColumnHeader<Row>({ column: { header, note, help } }: { column: Column<Row> }) {
  return (
    <>
      {help ? (
        <span className="inline-flex items-center gap-1.5">
          {header}
          <HelpTip subject={header} text={help} />
        </span>
      ) : (
        header
      )}
      {note && <span className="block text-xs font-normal">{note}</span>}
    </>
  )
}
