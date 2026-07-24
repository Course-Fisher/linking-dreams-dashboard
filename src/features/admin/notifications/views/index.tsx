import { useQuery } from "@tanstack/react-query";
import { BellIcon, SendIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { SelectFilter } from "#/components/shared/select-filter";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import { getNotificationsOptions } from "#/features/shared/notifications/queries";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatRelativeTime } from "#/lib/date";
import { SendNotificationDialog } from "../components/send-dialog";

const ALL = "all";

const TYPE_ITEMS = [
	{ value: ALL, label: "All types" },
	{ value: "announcement", label: "Announcement" },
	{ value: "enrollment", label: "Enrollment" },
	{ value: "transaction_completed", label: "Payment completed" },
	{ value: "instructor_application", label: "Instructor application" },
];

const READ_ITEMS = [
	{ value: ALL, label: "Read & unread" },
	{ value: "unread", label: "Unread only" },
	{ value: "read", label: "Read only" },
];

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

export function AdminNotificationsView() {
	const [type, setType] = useState(ALL);
	const [read, setRead] = useState(ALL);
	const [isSendOpen, setIsSendOpen] = useState(false);
	const canCreate = useHasPermission("notifications", "create");

	const { data, isLoading } = useQuery(
		getNotificationsOptions({
			type: type === ALL ? undefined : type,
			isRead: read === ALL ? undefined : read === "read",
		}),
	);

	const notifications = data?.data ?? [];

	return (
		<>
			<ListCard
				title="Notifications"
				description="Everything the platform has sent, and a way to send one directly."
				action={
					<div className="flex flex-wrap items-center gap-2">
						<SelectFilter
							value={type}
							onValueChange={setType}
							placeholder="Type"
							items={TYPE_ITEMS}
						/>
						<SelectFilter
							value={read}
							onValueChange={setRead}
							placeholder="Status"
							items={READ_ITEMS}
						/>
						{canCreate && (
							<Button onClick={() => setIsSendOpen(true)}>
								<SendIcon /> Send
							</Button>
						)}
					</div>
				}
				isLoading={isLoading}
				isEmpty={notifications.length === 0}
				loading={<LoadingState text="Loading notifications…" />}
				empty={
					<EmptyState
						icon={<BellIcon />}
						title="Nothing sent yet, notifications raised by the platform will appear here."
					/>
				}
			>
				<ItemGroup className="gap-1.5 py-2">
					{notifications.map((notification) => (
						<Item key={notification.id} variant="outline" size="sm">
							<ItemMedia variant="icon">
								<BellIcon />
							</ItemMedia>
							<ItemContent>
								<ItemTitle className="w-full justify-between gap-2">
									<span className="truncate font-normal">
										{notification.message}
									</span>
									<span className="shrink-0 text-muted-foreground">
										{formatRelativeTime(notification.createdAt)}
									</span>
								</ItemTitle>
								<ItemDescription>
									Recipient {notification.userId}
								</ItemDescription>
							</ItemContent>
							<Badge variant={TYPE_VARIANT[notification.type] ?? "neutral"}>
								{notification.type.replace(/_/g, " ")}
							</Badge>
							{!notification.isRead && <Badge variant="warning">Unread</Badge>}
						</Item>
					))}
				</ItemGroup>
			</ListCard>

			{isSendOpen && (
				<SendNotificationDialog
					isOpen={isSendOpen}
					onOpenChange={setIsSendOpen}
				/>
			)}
		</>
	);
}
