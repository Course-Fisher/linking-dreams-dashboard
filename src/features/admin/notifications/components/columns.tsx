import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "#/components/ui/badge";
import type { INotification } from "#/features/common/types";

const typeLabels: Record<string, { label: string; className: string }> = {
	announcement: {
		label: "Announcement",
		className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
	},
	review: {
		label: "Review",
		className:
			"bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
	},
	enrollment: {
		label: "Enrollment",
		className:
			"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
	},
	course_published: {
		label: "Course Published",
		className: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
	},
	transaction_initiated: {
		label: "Tx Initiated",
		className:
			"bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
	},
	transaction_completed: {
		label: "Tx Completed",
		className:
			"bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
	},
};

export const adminNotificationColumns: ColumnDef<INotification>[] = [
	{
		accessorKey: "message",
		header: "Message",
		cell: ({ row }) => (
			<span className="font-medium">{row.original.message}</span>
		),
	},
	{
		accessorKey: "type",
		header: "Type",
		cell: ({ row }) => {
			const info = typeLabels[row.original.type] ?? {
				label: row.original.type,
				className:
					"bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
			};
			return <Badge className={info.className}>{info.label}</Badge>;
		},
	},
	{
		accessorKey: "isRead",
		header: "Status",
		cell: ({ row }) =>
			row.original.isRead ? (
				<Badge variant="secondary">Read</Badge>
			) : (
				<Badge variant="default">New</Badge>
			),
	},
	{
		accessorKey: "createdAt",
		header: "Date",
		cell: ({ row }) => format(new Date(row.original.createdAt), "PPP p"),
	},
];
