import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { LoadingState } from "#/components/shared/loading-state";
import { StudentItemContent } from "#/components/shared/student-item";
import { Avatar, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Item, ItemGroup } from "#/components/ui/item";
import { getAdminNotificationsOptions } from "#/features/shared/notifications/queries";
import type { INotification } from "#/features/shared/notifications/types";
import { formatDateTime } from "#/lib/date";
import { TYPE_VARIANT } from "./columns";

const RECIPIENTS_PAGE_SIZE = 20;

export function BroadcastDetailDialog({
	notification,
	isOpen,
	onOpenChange,
}: {
	notification: INotification;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const [page, setPage] = useState(1);

	const { data, isLoading, isFetching } = useQuery(
		getAdminNotificationsOptions({
			broadcastId: notification.broadcastId ?? undefined,
			page,
			limit: RECIPIENTS_PAGE_SIZE,
		}),
	);

	const recipients = data?.data ?? [];

	return (
		<ViewDialog
			title="Broadcast"
			description={formatDateTime(notification.createdAt)}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<ItemGroup className="gap-2">
				<Item variant="muted" size="sm">
					<Badge variant={TYPE_VARIANT[notification.type] ?? "neutral"}>
						{notification.type.replace(/_/g, " ")}
					</Badge>
				</Item>
				<Item variant="muted" size="sm">
					<p className="text-sm">{notification.message}</p>
				</Item>
				<Item variant="muted" size="sm">
					<span className="text-sm text-muted-foreground">
						{notification.recipientCount ?? 1} sent ·{" "}
						{notification.unreadCount ?? 0} unread
					</span>
				</Item>
			</ItemGroup>

			{notification.imageUrl && (
				<Avatar className="mt-4 h-40 w-full rounded-md border after:rounded-md">
					<AvatarImage
						src={notification.imageUrl}
						alt=""
						className="rounded-md object-cover"
					/>
				</Avatar>
			)}

			<div className="mt-4">
				{isLoading ? (
					<LoadingState text="Loading recipients…" />
				) : (
					<>
						<ItemGroup className="gap-2">
							{recipients.map((recipient) => (
								<Item key={recipient.id} variant="muted" size="sm">
									<StudentItemContent
										name={recipient.user?.name ?? recipient.userId}
										email={recipient.user?.email}
										image={recipient.user?.image}
									/>
									<Badge variant={recipient.isRead ? "outline" : "warning"}>
										{recipient.isRead ? "Read" : "Unread"}
									</Badge>
								</Item>
							))}
						</ItemGroup>

						<div className="mt-3 flex items-center justify-end gap-2">
							<span className="mr-auto text-sm text-muted-foreground">
								Page {page}
							</span>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setPage((p) => p - 1)}
								disabled={page <= 1 || isFetching}
							>
								Previous
							</Button>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setPage((p) => p + 1)}
								disabled={!data?.hasMore || isFetching}
							>
								Next
							</Button>
						</div>
					</>
				)}
			</div>
		</ViewDialog>
	);
}
