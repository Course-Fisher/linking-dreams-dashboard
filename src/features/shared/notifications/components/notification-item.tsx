import { useNavigate } from "@tanstack/react-router";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemMedia,
	ItemTitle,
} from "#/components/ui/item";
import {
	NOTIFICATION_TYPE_FALLBACK,
	NOTIFICATION_TYPE_META,
} from "#/features/shared/notifications/constants";
import { useMarkNotificationRead } from "#/features/shared/notifications/mutations";
import { resolveNotificationLink } from "#/features/shared/notifications/notification-link";
import type { INotification } from "#/features/shared/notifications/types.ts";
import { formatRelativeTime } from "#/lib/date";
import { cn } from "#/lib/utils";

function typeMeta(type: string) {
	return (
		NOTIFICATION_TYPE_META[type as keyof typeof NOTIFICATION_TYPE_META] ??
		NOTIFICATION_TYPE_FALLBACK
	);
}

export function NotificationItem({
	notification,
	role,
	onNavigate,
}: {
	notification: INotification;
	role: "admin" | "instructor" | "student";
	onNavigate?: () => void;
}) {
	const info = typeMeta(notification.type);
	const Icon = info.icon;
	const unread = !notification.isRead;
	const navigate = useNavigate();
	const markRead = useMarkNotificationRead();
	const link = resolveNotificationLink(notification, role);

	function handleClick() {
		if (unread) markRead.mutate(notification.id);
		if (link) {
			navigate(link as never);
			onNavigate?.();
		}
	}

	return (
		<Item
			asChild
			size="sm"
			className={cn(
				"flex-nowrap items-start gap-3 rounded-none border-b px-3 py-3 text-left transition-colors last:border-b-0 hover:bg-muted/50",
				unread && "bg-primary/5",
				link && "cursor-pointer",
			)}
		>
			<button type="button" onClick={handleClick}>
				<ItemMedia
					variant="icon"
					className={cn(
						"size-8 translate-y-0! self-start rounded-full",
						unread
							? "bg-primary/10 text-primary"
							: "bg-muted text-muted-foreground",
					)}
				>
					<Icon className="size-4" />
				</ItemMedia>
				<ItemContent className="gap-0.5">
					<ItemTitle className="w-full flex-nowrap items-center justify-between gap-2">
						<span
							className={cn(
								"min-w-0 truncate text-sm leading-5 text-foreground",
								unread ? "font-semibold" : "font-medium",
							)}
						>
							{info.label}
						</span>
						<span className="shrink-0 text-xs font-normal leading-5 text-muted-foreground tabular-nums">
							{formatRelativeTime(notification.createdAt)}
						</span>
					</ItemTitle>
					<ItemDescription className="line-clamp-3 text-[13px] leading-5 text-muted-foreground">
						{notification.message}
					</ItemDescription>
				</ItemContent>
			</button>
		</Item>
	);
}
