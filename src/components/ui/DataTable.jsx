import React from 'react'

export function DataTable({
  columns = [], // [{ key: 'id', header: 'Order ID', render?: (row) => node }]
  data = [],
  emptyMessage = 'No data available',
  onRowClick,
  className = '',
}) {
  if (data.length === 0) {
    return (
      <div className="w-full bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl p-8 text-center text-xs text-[#6B7A70]">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className={`w-full overflow-hidden bg-[#FAF8F2] border border-[#E2DCCB] rounded-2xl shadow-soft ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2DCCB] bg-[#E8E0CC]/35 text-[11px] font-bold text-[#6B7A70] uppercase tracking-wider">
              {columns.map((col) => (
                <th key={col.key || col.header} className="py-3 px-4 sm:px-5">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DCCB]/60 text-xs sm:text-sm">
            {data.map((row, idx) => (
              <tr
                key={row.id || idx}
                onClick={() => onRowClick?.(row)}
                className={`transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-[#E8E0CC]/30' : ''
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key || col.header} className="py-3.5 px-4 sm:px-5 text-[#1F2A24]">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DataTable
