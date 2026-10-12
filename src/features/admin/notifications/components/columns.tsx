import type { ColumnDef } from "@tanstack/react-table";
import { TrashIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import {
	NOTIFICATION_TYPE_FALLBACK,
	NOTIFICATION_TYPE_META,
} from "#/features/shared/notifications/constants";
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
	showRecipients?: boolean;
}

function typeLabel(type: string) {
	return (
		NOTIFICATION_TYPE_META[type as keyof typeof NOTIFICATION_TYPE_META] ??
		NOTIFICATION_TYPE_FALLBACK
	).label;
}

export function getNotificationColumns({
	onOpenBroadcast,
	onDelete,
	showRecipients = true,
}: NotificationColumnActions): ColumnDef<INotification>[] {
	const columns: ColumnDef<INotification>[] = [
		{
			accessorKey: "message",
			header: "Message",
			enableSorting: false,
			cell: ({ row }) => (
				<span
					title={row.original.message}
					className="line-clamp-2 max-w-full whitespace-normal font-medium sm:max-w-md"
				>
					{row.original.message}
				</span>
			),
		},
		...(showRecipients ? [recipientsColumn(onOpenBroadcast)] : []),
		{
			accessorKey: "type",
			header: "Type",
			enableSorting: false,
			cell: ({ row }) => (
				<Badge
					variant={TYPE_VARIANT[row.original.type] ?? "neutral"}
					className="whitespace-nowrap"
				>
					{typeLabel(row.original.type)}
				</Badge>
			),
		},
		{
			accessorKey: "isRead",
			header: "Status",
			enableSorting: false,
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
			header: "When",
			enableSorting: false,
			cell: ({ row }) => (
				<span className="whitespace-nowrap tabular-nums text-muted-foreground">
					{formatDateTime(row.original.createdAt)}
				</span>
			),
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
									onClick={(event) => {
										event.stopPropagation();
										onDelete(String(notification.id));
									}}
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

function recipientsColumn(
	onOpenBroadcast: NotificationColumnActions["onOpenBroadcast"],
): ColumnDef<INotification> {
	return {
		accessorKey: "recipientCount",
		header: "Recipients",
		enableSorting: false,
		cell: ({ row }) => {
			const count = row.original.recipientCount ?? 1;
			if (count <= 1) return row.original.user?.name ?? "-";
			return (
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation();
						onOpenBroadcast(row.original);
					}}
					className="inline-flex"
				>
					<Badge variant="info" className="cursor-pointer hover:opacity-80">
						{count} sent
					</Badge>
				</button>
			);
		},
	};
}
