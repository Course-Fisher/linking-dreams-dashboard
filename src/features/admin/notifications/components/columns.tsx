import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import type { INotification } from "#/features/shared/notifications/types";
import { formatDateTime } from "#/lib/date";

export const TYPE_VARIANT: Record<
	string,
	"info" | "success" | "warning" | "danger"
> = {
	announcement: "info",
	enrollment: "info",
	transaction_completed: "success",
	transaction_initiated: "warning",
	course_published: "success",
	course_unpublished: "warning",
	instructor_approved: "success",
	instructor_application: "warning",
	certificate_issued: "success",
};

export const notificationColumns: ColumnDef<INotification>[] = [
	{
		accessorKey: "message",
		header: "Message",
		enableSorting: false,
		cell: ({ row }) => (
			<span className="block max-w-md truncate font-medium">
				{row.original.message}
			</span>
		),
	},
	{
		accessorKey: "type",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Type" />
		),
		cell: ({ row }) => (
			<Badge variant={TYPE_VARIANT[row.original.type] ?? "neutral"}>
				{row.original.type.replace(/_/g, " ")}
			</Badge>
		),
	},
	{
		accessorKey: "isRead",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) => (
			<Badge variant={row.original.isRead ? "outline" : "warning"}>
				{row.original.isRead ? "Read" : "Unread"}
			</Badge>
		),
	},
	{
		accessorKey: "createdAt",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="When" />
		),
		cell: ({ row }) => formatDateTime(row.original.createdAt),
	},
];
