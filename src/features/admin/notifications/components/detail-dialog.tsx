import { TrashIcon } from "lucide-react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { StudentItemContent } from "#/components/shared/student-item";
import { Avatar, AvatarImage } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/components/ui/item";
import type { INotification } from "#/features/shared/notifications/types";
import { formatDateTime } from "#/lib/date";
import { TYPE_VARIANT } from "./columns";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
	return (
		<Item variant="muted" size="sm">
			<ItemContent>
				<ItemDescription>{label}</ItemDescription>
				<ItemTitle className="font-normal">{value}</ItemTitle>
			</ItemContent>
		</Item>
	);
}

export function NotificationDetailDialog({
	notification,
	isOpen,
	onOpenChange,
	onDelete,
}: {
	notification: INotification;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	onDelete?: (id: string) => void;
}) {
	const recipient = notification.user;

	return (
		<ViewDialog
			title="Notification"
			description={formatDateTime(notification.createdAt)}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<ItemGroup className="gap-2">
				<Item variant="muted" size="sm">
					<StudentItemContent
						name={recipient?.name ?? notification.userId}
						email={recipient?.email}
						image={recipient?.image}
					/>
				</Item>
				<Row
					label="Type"
					value={
						<Badge variant={TYPE_VARIANT[notification.type] ?? "neutral"}>
							{notification.type.replace(/_/g, " ")}
						</Badge>
					}
				/>
				<Row
					label="Status"
					value={
						<Badge variant={notification.isRead ? "outline" : "warning"}>
							{notification.isRead ? "Read" : "Unread"}
						</Badge>
					}
				/>
				<Row label="Message" value={notification.message} />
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

			{onDelete && (
				<Button
					variant="outline"
					className="mt-4 w-full text-destructive hover:text-destructive"
					onClick={() => onDelete(String(notification.id))}
				>
					<TrashIcon /> Delete notification
				</Button>
			)}
		</ViewDialog>
	);
}
