import React from 'react';

interface Column<T> {
    key: string;
    header: string;
    render: (item: T) => React.ReactNode;
    className?: string;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    keyExtractor: (item: T) => string;
    onRowClick?: (item: T) => void;
    emptyMessage?: string;
}

function DataTable<T>({ columns, data, keyExtractor, onRowClick, emptyMessage = 'No data found.' }: DataTableProps<T>) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left">
                <thead>
                    <tr className="border-b border-[var(--color-card-border)]">
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)] bg-[var(--color-background)]/40 ${col.className || ''}`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-card-border)]">
                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length} className="px-5 py-8 text-center text-sm text-[var(--color-text-muted)]">
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr
                                key={keyExtractor(item)}
                                className={`hover:bg-[var(--color-background)]/30 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                                onClick={() => onRowClick?.(item)}
                            >
                                {columns.map((col) => (
                                    <td key={col.key} className={`px-5 py-3.5 text-sm text-[var(--color-text-primary)] ${col.className || ''}`}>
                                        {col.render(item)}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default DataTable;
