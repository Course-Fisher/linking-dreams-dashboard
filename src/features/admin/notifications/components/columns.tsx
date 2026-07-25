import type { ColumnDef } from "@tanstack/react-table";
import { TrashIcon } from "lucide-react";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import type { INotification } from "#/features/shared/notifications/types";
import { formatDateTime } from "#/lib/date";

const TYPE_VARIANT: Record<string, "info" | "success" | "warning" | "danger"> =
	{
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

export function getNotificationColumns(
	onDelete?: (id: string) => void,
): ColumnDef<INotification>[] {
	return [
		{
			accessorKey: "message",
			header: "Message",
			enableSorting: false,
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="max-w-md truncate font-medium">
						{row.original.message}
					</span>
					<span className="text-xs text-muted-foreground">
						{row.original.user
							? `${row.original.user.name} · ${row.original.user.email}`
							: row.original.userId}
					</span>
				</div>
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
		...(onDelete
			? [
					{
						id: "actions",
						header: () => <span className="sr-only">Actions</span>,
						enableSorting: false,
						cell: ({ row }: { row: { original: INotification } }) => (
							<div className="flex justify-end">
								<Tooltip>
									<TooltipTrigger asChild>
										<Button
											variant="ghost"
											size="icon-sm"
											className="text-destructive"
											aria-label="Delete notification"
											onClick={() => onDelete(String(row.original.id))}
										>
											<TrashIcon className="size-4" />
										</Button>
									</TooltipTrigger>
									<TooltipContent>Delete notification</TooltipContent>
								</Tooltip>
							</div>
						),
					} satisfies ColumnDef<INotification>,
				]
			: []),
	];
}
