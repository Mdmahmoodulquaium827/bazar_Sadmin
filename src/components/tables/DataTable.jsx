import {
  useLegacyTable,
  getCoreRowModel,
} from "@tanstack/react-table/legacy";
import { flexRender } from "@tanstack/react-table";

export default function DataTable({
  columns,
  data = [],
  onRowClick,
  emptySlot,
}) {
  const table = useLegacyTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const rows = table.getRowModel().rows;

  if (rows.length === 0 && emptySlot) {
    return emptySlot;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[680px]">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr
              key={headerGroup.id}
              className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-500"
            >
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className={`py-3 px-3 whitespace-nowrap ${
                    header.column.columnDef.meta?.headerClassName || ""
                  }`}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={onRowClick ? () => onRowClick(row.original) : undefined}
              className={`transition-colors ${
                onRowClick ? "hover:bg-[#FAFAFB] cursor-pointer" : ""
              }`}
            >
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={`py-3 px-3 text-xs sm:text-[13px] align-middle ${
                    cell.column.columnDef.meta?.cellClassName || ""
                  }`}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
