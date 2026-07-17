import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  type OnChangeFn,
  type SortingState,
  getFilteredRowModel,
  type ColumnFiltersState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { Button } from "#/components/ui/button";
import { SearchInput } from "#/components/shared/search-input";
import type { ReactNode } from "react";
import { useState } from "react";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchKey?: string;
  searchPlaceholder?: string;
  /** Custom filter controls (e.g. server-driven search/selects) rendered where
   * the built-in search input goes. Use instead of `searchKey` when filtering
   * happens on the server. */
  toolbar?: ReactNode;
  /** Rendered alongside the search input, e.g. header action buttons. */
  actions?: ReactNode;
  /** When the data is server-paginated, drives the Previous/Next buttons
   * instead of the client-side pagination model. */
  serverPagination?: {
    /** Current page number, 1-indexed. Shown as "Page N" next to the
     * controls — omit only if the caller genuinely has no page state. */
    page?: number;
    canPrev: boolean;
    canNext: boolean;
    onPrev: () => void;
    onNext: () => void;
  };
  /** When sorting happens on the server, pass the sort state + handler here.
   * Enables `manualSorting` so sortable headers drive this state upward (the
   * parent maps it to backend sort params) instead of re-sorting client-side. */
  serverSorting?: {
    sorting: SortingState;
    onSortingChange: OnChangeFn<SortingState>;
  };
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Search...",
  toolbar,
  actions,
  serverPagination,
  serverSorting,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    ...(serverSorting
      ? {
          manualSorting: true,
          // Toggle asc ↔ desc only — a third click clearing the sort would
          // silently fall the backend back to its default order.
          enableSortingRemoval: false,
          onSortingChange: serverSorting.onSortingChange,
          state: { sorting: serverSorting.sorting, columnFilters },
        }
      : {
          onSortingChange: setSorting,
          getSortedRowModel: getSortedRowModel(),
          state: { sorting, columnFilters },
        }),
  });

  return (
    <div>
      {(searchKey || toolbar || actions) && (
        <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          {(searchKey || toolbar) && (
            <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
              {searchKey && (
                <SearchInput
                  placeholder={searchPlaceholder}
                  onSearch={(value) =>
                    table.getColumn(searchKey)?.setFilterValue(value)
                  }
                  className="w-full sm:max-w-sm"
                />
              )}
              {toolbar}
            </div>
          )}
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
      )}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No matches — try a different search or filter.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end gap-2 py-4">
        {serverPagination?.page !== undefined && (
          <span className="mr-auto text-sm text-muted-foreground">
            Page {serverPagination.page}
          </span>
        )}
        {!serverPagination && table.getPageCount() > 1 && (
          <span className="mr-auto text-sm text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </span>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            serverPagination ? serverPagination.onPrev() : table.previousPage()
          }
          disabled={
            serverPagination
              ? !serverPagination.canPrev
              : !table.getCanPreviousPage()
          }
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            serverPagination ? serverPagination.onNext() : table.nextPage()
          }
          disabled={
            serverPagination
              ? !serverPagination.canNext
              : !table.getCanNextPage()
          }
        >
          Next
        </Button>
      </div>
    </div>
  );
}
