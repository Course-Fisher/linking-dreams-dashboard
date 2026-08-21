import {
	type ColumnDef,
	flexRender,
	type OnChangeFn,
	type SortingState,
	useReactTable,
	getCoreRowModel,
} from "@tanstack/react-table";
import type { ReactNode } from "react";
import { cn } from "#/lib/utils";
import {
	Item,
	ItemGroup,
	ItemContent,
	ItemDescription,
	ItemHeader,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";

interface MobileDataViewProps<TData, TValue> {
	columns: ColumnDef<TData, TValue>[];
	data: TData[];
	onRowClick?: (row: TData) => void;
	renderItem?: (row: TData, cells: any[]) => ReactNode;
	renderItemFooter?: (row: TData) => ReactNode;
	maxTitleCells?: number;
}

export function MobileDataView<TData, TValue>({
	columns,
	data,
	onRowClick,
	renderItem,
	renderItemFooter,
	maxTitleCells = 2,
}: MobileDataViewProps<TData, TValue>) {
	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
	});

	if (data.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-12 text-center">
				<p className="text-sm text-muted-foreground">
					No matches, try a different search or filter.
				</p>
			</div>
		);
	}

	return (
		<ItemGroup data-size="sm">
			{table.getRowModel().rows.map((row) => {
				const cells = row.getVisibleCells();
				const rowData = row.original;

				if (renderItem) {
					return (
						<Item
							key={row.id}
							variant="outline"
							size="sm"
							{...(onRowClick
								? {
										asChild: true,
										onClick: () => onRowClick(rowData),
									}
								: {})}
						>
							{renderItem(rowData, cells)}
						</Item>
					);
				}

				const firstCell = cells[0];
				const remainingCells = cells.slice(1);
				const titleCells = remainingCells.slice(0, maxTitleCells);
				const descriptionCells = remainingCells.slice(maxTitleCells);

				return (
					<Item
						key={row.id}
						variant="outline"
						size="sm"
						{...(onRowClick
							? {
									role: "button",
									tabIndex: 0,
									className:
										"cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
									onClick: () => onRowClick(rowData),
									onKeyDown: (e: React.KeyboardEvent) => {
										if (e.key === "Enter" || e.key === " ") {
											e.preventDefault();
											onRowClick(rowData);
										}
									},
								}
							: {})}
					>
						<ItemContent>
							<ItemHeader>
								<ItemTitle>
									{flexRender(
										firstCell.column.columnDef.cell,
										firstCell.getContext(),
									)}
								</ItemTitle>
								{titleCells.length > 0 && (
									<div className="flex gap-1">
										{titleCells.map((cell) => (
											<span
												key={cell.id}
												className="text-xs text-muted-foreground"
											>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</span>
										))}
									</div>
								)}
							</ItemHeader>
							{descriptionCells.length > 0 && (
								<ItemDescription>
									{descriptionCells.map((cell, index) => (
										<div key={cell.id} className="flex gap-1">
											<span className="font-medium text-foreground">
												{flexRender(
													cell.column.columnDef.header,
													cell.getContext(),
												)}
												:
											</span>
											<span>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</span>
											{index < descriptionCells.length - 1 && (
												<span>•</span>
											)}
										</div>
									))}
								</ItemDescription>
							)}
							{renderItemFooter && renderItemFooter(rowData)}
						</ItemContent>
					</Item>
				);
			})}
		</ItemGroup>
	);
}
