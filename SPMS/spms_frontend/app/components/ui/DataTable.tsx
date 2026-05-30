"use client";

import { type ReactNode, useState } from "react";
import Spinner from "./Spinner";

interface Column<T> {
  key: string;
  header: string;
  render?: (item: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField: string;
  loading?: boolean;
  emptyMessage?: string;
  footer?: ReactNode;
  onRowClick?: (item: T) => void;
  pageSize?: number;
}

export default function DataTable<T extends Record<string, any>>({
  columns, data, keyField, loading, emptyMessage = "No data found.", footer, onRowClick, pageSize = 10,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIdx = (safeCurrentPage - 1) * pageSize;
  const pageData = data.slice(startIdx, startIdx + pageSize);
  const showPagination = data.length > pageSize;

  return (
    <div className="glass rounded-xl overflow-hidden glow-border">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border-primary">
          <thead>
            <tr className="bg-bg-tertiary/50">
              {columns.map((col) => (
                <th key={col.key} className={`py-3 px-4 text-left text-[10px] font-bold text-text-muted uppercase tracking-widest ${col.className || ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-secondary">
            {loading ? (
              <tr><td colSpan={columns.length} className="text-center py-16"><Spinner /></td></tr>
            ) : pageData.length === 0 ? (
              <tr><td colSpan={columns.length} className="text-center py-16 text-text-muted text-sm">{emptyMessage}</td></tr>
            ) : (
              pageData.map((item, idx) => (
                <tr key={item[keyField]}
                  onClick={() => onRowClick?.(item)}
                  className={`hover:bg-bg-hover transition-all duration-200 ${onRowClick ? "cursor-pointer" : ""}`}
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`py-3.5 px-4 text-sm ${col.className || ""}`}>
                      {col.render ? col.render(item) : item[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination + Footer */}
      <div className="px-4 py-3 border-t border-border-primary bg-bg-tertiary/30 flex items-center justify-between gap-4 flex-wrap">
        <div className="text-[11px] text-text-muted font-semibold">
          {footer || `Showing ${data.length === 0 ? 0 : startIdx + 1}–${Math.min(startIdx + pageSize, data.length)} of ${data.length}`}
        </div>
        {showPagination && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={safeCurrentPage <= 1}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold text-text-secondary hover:bg-bg-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - safeCurrentPage) <= 1)
              .reduce<(number | "...")[]>((acc, p, i, arr) => {
                if (i > 0 && p - (arr[i - 1]) > 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === "..." ? (
                  <span key={`dots-${i}`} className="px-1 text-text-muted text-xs">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p as number)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors cursor-pointer ${safeCurrentPage === p ? "bg-accent text-text-primary shadow-sm" : "text-text-secondary hover:bg-bg-hover"}`}
                  >
                    {p}
                  </button>
                )
              )}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage >= totalPages}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold text-text-secondary hover:bg-bg-hover disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
