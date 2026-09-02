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
import { TableShell } from "./table-shell";
import { MobileDataView } from "./mobile-data-view";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchKey?: string;
  searchPlaceholder?: string;
  toolbar?: ReactNode;
  actions?: ReactNode;
  emptyMessage?: ReactNode;
  serverPagination?: {
    page?: number;
    canPrev: boolean;
    canNext: boolean;
    onPrev: () => void;
    onNext: () => void;
  };
  serverSorting?: {
    sorting: SortingState;
    onSortingChange: OnChangeFn<SortingState>;
  };
	renderMobileItem?: (row: TData, cells: any[]) => ReactNode;
	renderMobileItemFooter?: (row: TData) => ReactNode;
	maxMobileTitleCells?: number;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Search...",
  toolbar,
  actions,
  emptyMessage,
  serverPagination,
  serverSorting,
	renderMobileItem,
	renderMobileItemFooter,
	maxMobileTitleCells,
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

  const canGoBack = serverPagination
    ? serverPagination.canPrev
    : table.getCanPreviousPage();
  const showPagination = data.length > 0 || canGoBack;
  const isBlank = table.getRowModel().rows.length === 0;

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {(searchKey || toolbar || actions) && (
        <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          {(searchKey || toolbar) && (
            <fieldset
              disabled={data.length === 0}
              className="flex flex-1 flex-col gap-2 disabled:opacity-50 sm:flex-row sm:items-center [&>*]:w-full sm:[&>*]:w-auto"
            >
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
            </fieldset>
          )}
          {actions && (
            <div className="flex flex-wrap items-center gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">{actions}</div>
          )}
        </div>
      )}
      {isBlank ? (
        <div className="flex min-h-64 flex-1 flex-col items-center justify-center">
          {emptyMessage ?? (
            <span className="text-sm text-muted-foreground">
              No matches, try a different search or filter.
            </span>
          )}
        </div>
      ) : (
        <>
        <div className="block sm:hidden">
          <MobileDataView
            columns={columns}
            data={data}
            emptyMessage={emptyMessage}
            renderItem={renderMobileItem}
            renderItemFooter={renderMobileItemFooter}
            maxTitleCells={maxMobileTitleCells}
          />
        </div>

        <TableShell className="hidden sm:block">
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
                  <TableCell colSpan={columns.length} className="text-center">
                    {emptyMessage ?? (
                      <span className="flex h-24 items-center justify-center text-sm text-muted-foreground">
                        No matches, try a different search or filter.
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableShell>
        </>
      )}
      {showPagination && (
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
      )}
    </div>
  );
}
