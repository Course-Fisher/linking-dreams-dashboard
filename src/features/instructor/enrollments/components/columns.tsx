import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { MatrixCell } from "#/features/shared/course-modules/components/matrix-cell";
import type { IMatrixCellModule } from "#/features/shared/course-modules/types";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import type { IEnrollment } from "../types";
import { enrollmentStatusVariant, transactionStatusVariant } from "../utils";

function initials(name: string) {
	return name
		.split(" ")
		.map((part) => part[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();
}

const enrollmentColumns: ColumnDef<IEnrollment>[] = [
	{
		id: "student",
		header: "Student",
		enableSorting: false,
		cell: ({ row }) => (
			<div className="flex items-center gap-3">
				<Avatar className="size-8 shrink-0">
					<AvatarFallback className="text-xs font-semibold uppercase">
						{initials(row.original.student.name)}
					</AvatarFallback>
				</Avatar>
				<div className="flex min-w-0 flex-col">
					<span className="truncate font-medium">
						{row.original.student.name}
					</span>
					<span className="truncate text-xs text-muted-foreground">
						{row.original.student.email}
					</span>
				</div>
			</div>
		),
	},
	{
		id: "crn",
		accessorKey: "crn",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="CRN" />
		),
		cell: ({ row }) =>
			row.original.crn !== undefined ? (
				<span className="font-mono text-xs tabular-nums text-muted-foreground">
					#{row.original.crn}
				</span>
			) : (
				<span className="text-muted-foreground">-</span>
			),
	},
	{
		id: "course",
		header: "Course",
		enableSorting: false,
		cell: ({ row }) => (
			<span
				className="block max-w-[16rem] truncate"
				title={row.original.course?.title}
			>
				{row.original.course?.title ?? "-"}
			</span>
		),
	},
	{
		id: "enrolledAt",
		accessorKey: "enrolledAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Enrolled" />
		),
		cell: ({ row }) => (
			<span className="whitespace-nowrap text-sm text-muted-foreground">
				{formatDateTime(row.original.enrolledAt)}
			</span>
		),
	},
	{
		id: "status",
		accessorKey: "status",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) => (
			<Badge
				variant={enrollmentStatusVariant(row.original.status)}
				className="capitalize"
			>
				{row.original.status}
			</Badge>
		),
	},
	{
		id: "payment",
		header: "Payment",
		enableSorting: false,
		cell: ({ row }) =>
			row.original.transaction ? (
				<Badge
					variant={transactionStatusVariant(row.original.transaction.status)}
					className="capitalize"
				>
					{row.original.transaction.status}
				</Badge>
			) : (
				<span className="text-xs text-muted-foreground">-</span>
			),
	},
	{
		id: "pricePaid",
		accessorKey: "pricePaid",
		header: ({ column }) => (
			<DataTableColumnHeader
				column={column}
				title="Price"
				className="justify-end"
			/>
		),
		cell: ({ row }) => (
			<div className="text-right font-medium tabular-nums">
				{formatMoney(row.original.pricePaid)}
			</div>
		),
	},
];

function moduleColumns(modules: IMatrixCellModule[]): ColumnDef<IEnrollment>[] {
	return modules.map((module, index) => ({
		id: `module-${module.id}`,
		enableSorting: false,
		header: () => (
			<Tooltip>
				<TooltipTrigger className="w-6 text-center tabular-nums">
					{module.order + 1}
				</TooltipTrigger>
				<TooltipContent>
					<p className="font-medium">{module.title}</p>
					<p className="text-xs">
						{module.startTime
							? formatDateTime(module.startTime)
							: "No schedule set"}
					</p>
				</TooltipContent>
			</Tooltip>
		),
		cell: ({ row }) => {
			const cell = row.original.cells?.[index];
			if (!cell) {
				return <span className="text-xs text-muted-foreground">-</span>;
			}
			return (
				<div className="flex justify-center">
					<MatrixCell
						cell={cell}
						module={module}
						labelPrefix={row.original.student.name}
						size="sm"
						focusable={false}
					/>
				</div>
			);
		},
	}));
}

export function enrollmentColumnsFor(
	modules: IMatrixCellModule[] | undefined,
): ColumnDef<IEnrollment>[] {
	if (!modules?.length) return enrollmentColumns;
	return [...enrollmentColumns, ...moduleColumns(modules)];
}
