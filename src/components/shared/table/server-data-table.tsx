import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type OnChangeFn,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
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

interface ServerDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
  /**
   * Server-driven sort state. When both `sorting` and `onSortingChange` are
   * passed, the table runs in `manualSorting` mode and sortable column headers
   * drive this state upward (the parent maps it to backend sort params). Omit
   * both to keep the table unsorted.
   */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Row click handler — makes rows behave as buttons (click + keyboard). */
  onRowClick?: (row: TData) => void;
}

/**
 * Table for server-paginated endpoints: filtering/search/sorting happen on the
 * backend, so this only renders rows and drives page/sort state upward
 * (unlike `DataTable`, which paginates and filters client-side).
 */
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
}: ServerDataTableProps<TData, TValue>) {
  const manualSorting = !!sorting && !!onSortingChange;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    ...(manualSorting
      ? {
          manualSorting: true,
          // Toggle asc ↔ desc only — a third click clearing the sort would
          // silently fall the backend back to its default order.
          enableSortingRemoval: false,
          state: { sorting },
          onSortingChange,
        }
      : {}),
  });

  return (
    <div>
      <div className="overflow-x-auto rounded-md border">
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
    </div>
  );
}
