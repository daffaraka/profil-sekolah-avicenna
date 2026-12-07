import { useMemo, useState, type ReactNode } from 'react';
import { flexRender } from '@tanstack/react-table';
import {
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useLegacyTable,
    type LegacyColumnDef,
} from '@tanstack/react-table/legacy';
import { cn } from '@/lib/cn';
import EmptyState from '@/components/overlays/EmptyState';

interface DataTableProps<TData extends object> {
    data: TData[];
    columns: Array<LegacyColumnDef<TData, unknown>>;
    searchPlaceholder?: string;
    initialPageSize?: number;
    emptyTitle?: string;
    emptyDescription?: string;
    toolbarExtra?: ReactNode;
}

export default function DataTable<TData extends object>({
    data,
    columns,
    searchPlaceholder = 'Cari data...',
    initialPageSize = 10,
    emptyTitle = 'Belum ada data',
    emptyDescription = 'Data yang Anda cari belum tersedia.',
    toolbarExtra,
}: DataTableProps<TData>) {
    const [globalFilter, setGlobalFilter] = useState('');
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: initialPageSize,
    });

    const indexedColumns = useMemo<Array<LegacyColumnDef<TData, unknown>>>(
        () => [
            {
                id: '__row_index',
                header: '#',
                cell: (info) =>
                    pagination.pageIndex * pagination.pageSize + info.row.index + 1,
            },
            ...columns,
        ],
        [columns, pagination.pageIndex, pagination.pageSize]
    );

    const table = useLegacyTable({
        data,
        columns: indexedColumns,
        state: {
            globalFilter,
            pagination,
        },
        onGlobalFilterChange: setGlobalFilter,
        onPaginationChange: setPagination,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    const rows = table.getRowModel().rows;
    const pageCount = Math.max(1, table.getPageCount());
    const currentPage = table.getState().pagination.pageIndex + 1;

    return (
        <div className="bg-white dark:bg-surface-800 rounded-xl border border-slate-200/80 dark:border-surface-700 shadow-soft overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-surface-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Tampilkan
                    </span>
                    <select
                        value={table.getState().pagination.pageSize}
                        onChange={(e) => table.setPageSize(Number(e.target.value))}
                        className="rounded-lg border-slate-300 dark:border-surface-700 bg-slate-50 dark:bg-surface-900 text-xs font-semibold text-slate-700 dark:text-slate-200 py-1.5"
                    >
                        {[10, 20, 50].map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                    {toolbarExtra}
                </div>

                <div className="relative w-full sm:w-72">
                    <i className="ph ph-magnifying-glass text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 text-base" />
                    <input
                        type="text"
                        value={globalFilter}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-surface-700 bg-slate-50 dark:bg-surface-900 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:ring-brand-500 focus:border-brand-500"
                    />
                </div>
            </div>

            {rows.length === 0 ? (
                <EmptyState title={emptyTitle} description={emptyDescription} />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr
                                    key={headerGroup.id}
                                    className="bg-slate-50 dark:bg-surface-900/60 border-b border-slate-200 dark:border-surface-700 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                                >
                                    {headerGroup.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            onClick={header.column.getToggleSortingHandler()}
                                            className={cn(
                                                'px-4 py-3 whitespace-nowrap',
                                                header.column.getCanSort() && 'cursor-pointer select-none hover:text-slate-800 dark:hover:text-white'
                                            )}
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
                        <tbody className="divide-y divide-slate-100 dark:divide-surface-700 text-sm">
                            {rows.map((row) => (
                                <tr
                                    key={row.id}
                                    className="hover:bg-slate-50/80 dark:hover:bg-surface-700/40 transition-colors"
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id} className="px-4 py-3.5 align-top">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="px-4 py-3 border-t border-slate-200 dark:border-surface-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>
                    Halaman <strong className="text-slate-800 dark:text-slate-200">{currentPage}</strong> dari{' '}
                    <strong className="text-slate-800 dark:text-slate-200">{pageCount}</strong> ({table.getFilteredRowModel().rows.length} data)
                </span>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-surface-700 font-semibold disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-surface-700"
                    >
                        Sebelumnya
                    </button>
                    <button
                        type="button"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-surface-700 font-semibold disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-surface-700"
                    >
                        Berikutnya
                    </button>
                </div>
            </div>
        </div>
    );
}
