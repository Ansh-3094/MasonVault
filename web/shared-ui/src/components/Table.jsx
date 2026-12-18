export function Table({ columns = [], rows = [], getRowKey, emptyMessage = 'No data to display.' }) {
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <thead className="bg-cream/70 text-xs uppercase tracking-wide text-navy">
          <tr>{columns.map((column) => <th key={column.key} scope="col" className="px-4 py-3 font-semibold">{column.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.length ? rows.map((row, index) => (
            <tr key={getRowKey ? getRowKey(row, index) : index} className="hover:bg-slate-50">
              {columns.map((column) => <td key={column.key} className="px-4 py-3 text-slate-700">{column.render ? column.render(row) : row[column.key]}</td>)}
            </tr>
          )) : (
            <tr><td colSpan={Math.max(columns.length, 1)} className="px-4 py-10 text-center text-slate-500">{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
