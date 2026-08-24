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

export const TYPE_VARIANT: Record<
	string,
	"info" | "success" | "warning" | "danger"
> = {
	announcement: "info",
	promotion: "info",
	enrollment: "info",
	transaction_completed: "success",
	transaction_initiated: "warning",
	course_published: "success",
	course_unpublished: "warning",
	instructor_approved: "success",
	instructor_application: "warning",
	certificate_issued: "success",
};

interface NotificationColumnActions {
	onOpenBroadcast: (notification: INotification) => void;
	onDelete?: (id: string) => void;
}

export function getNotificationColumns({
	onOpenBroadcast,
	onDelete,
}: NotificationColumnActions): ColumnDef<INotification>[] {
	const columns: ColumnDef<INotification>[] = [
		{
			accessorKey: "message",
			header: "Message",
			enableSorting: false,
			cell: ({ row }) => (
				<span className="block max-w-full truncate font-medium sm:max-w-md">
					{row.original.message}
				</span>
			),
		},
		{
			accessorKey: "recipientCount",
			header: "Recipients",
			enableSorting: false,
			cell: ({ row }) => {
				const count = row.original.recipientCount ?? 1;
				if (count <= 1) return row.original.user?.name ?? "-";
				return (
					<button
						type="button"
						onClick={() => onOpenBroadcast(row.original)}
						className="inline-flex"
					>
						<Badge variant="info" className="cursor-pointer hover:opacity-80">
							{count} sent
						</Badge>
					</button>
				);
			},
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
			cell: ({ row }) => {
				const count = row.original.recipientCount ?? 1;
				if (count > 1) {
					return (
						<span className="text-sm text-muted-foreground">
							{row.original.unreadCount ?? 0} unread
						</span>
					);
				}
				return (
					<Badge variant={row.original.isRead ? "outline" : "warning"}>
						{row.original.isRead ? "Read" : "Unread"}
					</Badge>
				);
			},
		},
		{
			accessorKey: "createdAt",
			header: ({ column }) => (
				<DataTableColumnHeader column={column} title="When" />
			),
			cell: ({ row }) => formatDateTime(row.original.createdAt),
		},
	];

	if (onDelete) {
		columns.push({
			id: "actions",
			header: () => <span className="sr-only">Actions</span>,
			enableSorting: false,
			cell: ({ row }) => {
				const notification = row.original;
				const isGroup = (notification.recipientCount ?? 1) > 1;
				if (isGroup) return null;
				return (
					<div className="flex justify-end">
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									variant="ghost"
									size="icon-sm"
									className="text-destructive hover:text-destructive"
									aria-label="Delete notification"
									onClick={() => onDelete(String(notification.id))}
								>
									<TrashIcon className="size-4" />
								</Button>
							</TooltipTrigger>
							<TooltipContent>Delete notification</TooltipContent>
						</Tooltip>
					</div>
				);
			},
		});
	}

	return columns;
}
