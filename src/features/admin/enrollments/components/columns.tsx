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
import type { EnrollmentAccessType, IEnrollment } from "../types";
import { enrollmentStatusVariant, transactionStatusVariant } from "../utils";

const ACCESS_TYPE_VARIANT: Record<
	EnrollmentAccessType,
	"default" | "outline" | "secondary"
> = {
	full: "default",
	partial: "secondary",
	free: "outline",
};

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
		id: "course",
		header: "Course",
		enableSorting: false,
		cell: ({ row }) => row.original.course?.title ?? "-",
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
		id: "accessType",
		header: "Type",
		enableSorting: false,
		cell: ({ row }) => (
			<Badge
				variant={ACCESS_TYPE_VARIANT[row.original.accessType]}
				className="capitalize"
			>
				{row.original.accessType}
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
		id: "enrolledAt",
		accessorKey: "enrolledAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Enrolled" />
		),
		cell: ({ row }) => (
			<span className="text-sm text-muted-foreground">
				{formatDateTime(row.original.enrolledAt)}
			</span>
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
			<div className="text-right">{formatMoney(row.original.pricePaid)}</div>
		),
	},
	{
		id: "totalPaid",
		header: "Total Paid",
		enableSorting: false,
		cell: ({ row }) => (
			<div className="text-sm">{formatMoney(row.original.totalPaid)}</div>
		),
	},
	{
		id: "attendance",
		header: "Attendance",
		enableSorting: false,
		cell: ({ row }) => {
			const { present, total } = row.original.attendance;
			return total === 0 ? (
				<span className="text-xs text-muted-foreground">-</span>
			) : (
				<span className="text-sm">
					{present}/{total}
				</span>
			);
		},
	},
	{
		id: "modulesCompleted",
		header: "Modules",
		enableSorting: false,
		cell: ({ row }) => {
			const { completed, total } = row.original.modulesCompleted;
			return total === 0 ? (
				<span className="text-xs text-muted-foreground">-</span>
			) : (
				<span className="text-sm">
					{completed}/{total}
				</span>
			);
		},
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
	return [
		...enrollmentColumns.filter(
			(column) =>
				column.id !== "attendance" && column.id !== "modulesCompleted",
		),
		...moduleColumns(modules),
	];
}
