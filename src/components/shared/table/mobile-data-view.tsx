import {
	type Cell,
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { isValidElement, type ReactNode, useMemo } from "react";
import { Item, ItemGroup } from "#/components/ui/item";
import { cn } from "#/lib/utils";

interface MobileDataViewProps<TData, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	onRowClick?: (row: TData) => void;
	renderItem?: (row: TData, cells: Cell<TData, unknown>[]) => ReactNode;
	renderItemFooter?: (row: TData) => ReactNode;
	maxTitleCells?: number;
	emptyMessage?: React.ReactNode;
}

export function MobileDataView<TData, TValue>({
	columns,
	data,
	onRowClick,
	renderItem,
	renderItemFooter,
	maxTitleCells = 2,
	emptyMessage = "No matches, try a different search or filter.",
}: MobileDataViewProps<TData, TValue>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
	});

	const labels = useMemo(() => {
		const map = new Map<string, string>();
		for (const group of table.getHeaderGroups()) {
			for (const header of group.headers) {
				const def = header.column.columnDef;
				let label = "";
				if (typeof def.header === "string") {
					label = def.header;
				} else if (typeof def.header === "function") {
					const element = def.header(header.getContext());
					if (isValidElement(element)) {
						const props = element.props as { title?: unknown };
						if (typeof props.title === "string") label = props.title;
					}
				}
				map.set(header.column.id, label);
			}
		}
		return map;
	}, [table]);

	if (data.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center px-4 py-12 text-center">
				{typeof emptyMessage === "string" ? (
					<p className="text-sm text-muted-foreground">{emptyMessage}</p>
				) : (
					emptyMessage
				)}
			</div>
		);
	}

	const interactive = (rowData: TData) =>
		onRowClick
			? {
					role: "button" as const,
					tabIndex: 0,
					onClick: () => onRowClick(rowData),
					onKeyDown: (event: React.KeyboardEvent) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onRowClick(rowData);
						}
					},
				}
			: {};

	return (
		<ItemGroup className="gap-2" data-size="sm">
			{table.getRowModel().rows.map((row) => {
				const cells = row.getVisibleCells();
				const rowData = row.original;

				if (renderItem) {
					return (
						<Item key={row.id} variant="outline" size="sm" {...interactive(rowData)}>
							<div className="flex min-w-0 flex-1 flex-col gap-2">
								{renderItem(rowData, cells)}
							</div>
						</Item>
					);
				}

				const [primaryCell, ...rest] = cells;
				const actionCells = rest.filter(
					(cell) => !labels.get(cell.column.id),
				);
				const detailCells = rest.filter((cell) => labels.get(cell.column.id));
				const primaryDetails = detailCells.slice(0, maxTitleCells);
				const remainingDetails = detailCells.slice(maxTitleCells);

				return (
					<Item
						key={row.id}
						variant="outline"
						size="sm"
						className={cn(
							"items-start",
							onRowClick &&
								"cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
						)}
						{...interactive(rowData)}
					>
						<div className="flex min-w-0 flex-1 flex-col gap-2">
							{primaryCell && (
								<div className="min-w-0 break-words font-medium text-sm">
									{flexRender(
										primaryCell.column.columnDef.cell,
										primaryCell.getContext(),
									)}
								</div>
							)}

							{primaryDetails.length > 0 && (
								<div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
									{primaryDetails.map((cell) => (
										<div key={cell.id} className="min-w-0 max-w-full break-words text-xs">
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</div>
									))}
								</div>
							)}

							{remainingDetails.length > 0 && (
								<dl className="grid min-w-0 grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs">
									{remainingDetails.map((cell) => (
										<div key={cell.id} className="contents">
											<dt className="truncate text-muted-foreground">
												{labels.get(cell.column.id)}
											</dt>
											<dd className="min-w-0 break-words text-foreground">
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</dd>
										</div>
									))}
								</dl>
							)}

							{(actionCells.length > 0 || renderItemFooter) && (
								<div className="flex min-w-0 flex-wrap items-center justify-end gap-1 border-t pt-2">
									{renderItemFooter?.(rowData)}
									{actionCells.map((cell) => (
										<div key={cell.id} className="min-w-0">
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</div>
									))}
								</div>
							)}
						</div>
					</Item>
				);
			})}
		</ItemGroup>
	);
}
