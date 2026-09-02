import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type OnChangeFn,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
import { Button } from "#/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table";
import { cn } from "#/lib/utils";
import { TableShell } from "./table-shell";
import { MobileDataView } from "./mobile-data-view";

interface ServerDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  onRowClick?: (row: TData) => void;
  toolbar?: ReactNode;
  actions?: ReactNode;
  emptyMessage?: ReactNode;
  footer?: ReactNode;
	renderMobileItem?: (row: TData, cells: any[]) => ReactNode;
	renderMobileItemFooter?: (row: TData) => ReactNode;
	maxMobileTitleCells?: number;
}

export function ServerDataTable<TData, TValue>({
  columns,
  data,
  page,
  hasMore,
  onPageChange,
  isFetching,
  sorting,
  onSortingChange,
  onRowClick,
  toolbar,
  actions,
  emptyMessage,
  footer,
	renderMobileItem,
	renderMobileItemFooter,
	maxMobileTitleCells,
}: ServerDataTableProps<TData, TValue>) {
  const manualSorting = !!sorting && !!onSortingChange;
  const isBlank = data.length === 0;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    ...(manualSorting
      ? {
          manualSorting: true,
          enableSortingRemoval: false,
          state: { sorting },
          onSortingChange,
        }
      : {}),
  });

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {(toolbar || actions) && (
        <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          {toolbar && (
            <fieldset
              disabled={isBlank}
              className="flex flex-1 flex-col gap-2 disabled:opacity-50 sm:flex-row sm:items-center [&>*]:w-full sm:[&>*]:w-auto"
            >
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
            onRowClick={onRowClick}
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
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    {...(onRowClick
                      ? {
                          role: "button",
                          tabIndex: 0,
                          className: cn(
                            "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                          ),
                          onClick: () => onRowClick(row.original),
                          onKeyDown: (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onRowClick(row.original);
                            }
                          },
                        }
                      : {})}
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
                    <div className="flex min-h-64 items-center justify-center">
                      {emptyMessage ?? (
                        <span className="text-sm text-muted-foreground">
                          No matches, try a different search or filter.
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableShell>
        </>
      )}
      {footer && <div className="pt-3">{footer}</div>}
      {(data.length > 0 || page > 1) && (
      <div className="flex items-center justify-end gap-2 py-4">
        <span className="mr-auto text-sm text-muted-foreground">
          Page {page}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1 || isFetching}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasMore || isFetching}
        >
          Next
        </Button>
      </div>
      )}
    </div>
  );
}
