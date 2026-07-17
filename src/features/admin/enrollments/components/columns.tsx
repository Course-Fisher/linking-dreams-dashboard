import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { formatDateTime } from "#/lib/date";
import { formatMoney } from "#/lib/format";
import type { IEnrollment } from "../types";
import { enrollmentStatusVariant, transactionStatusVariant } from "../utils";

// Column `id`s for sortable columns match the backend's EnrollmentSortBy keys
// (crn, status, pricePaid, enrolledAt) so the view can map sort state straight
// to sortBy/sortOrder. Student/Course/Payment sort on joined data the roster
// query can't order by, so they stay non-sortable.
export const enrollmentColumns: ColumnDef<IEnrollment>[] = [
	{
		id: "student",
		header: "Student",
		enableSorting: false,
		cell: ({ row }) => (
			<div className="flex flex-col">
				<span className="font-medium">{row.original.student.name}</span>
				<span className="text-xs text-muted-foreground">
					{row.original.student.email}
				</span>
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
				<span className="font-mono text-xs">#{row.original.crn}</span>
			) : (
				"—"
			),
	},
	{
		id: "course",
		header: "Course",
		enableSorting: false,
		cell: ({ row }) => row.original.course?.title ?? "—",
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
				<span className="text-xs text-muted-foreground">—</span>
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
];
