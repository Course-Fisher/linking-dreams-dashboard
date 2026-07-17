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
}: {
	notification: INotification;
}) {
	const info = typeMeta(notification.type);
	const Icon = info.icon;
	const unread = !notification.isRead;

	return (
		<Item
			size="sm"
			className={cn(
				// One calm surface: neutral row, subtle hover. Read/unread is the only
				// hierarchy — carried by a single primary accent, not a per-type hue.
				"items-start rounded-none border-b px-3 py-3 transition-colors last:border-b-0 hover:bg-muted/50",
				unread && "bg-primary/5",
			)}
		>
			<ItemMedia
				variant="icon"
				className={cn(
					"size-8 rounded-full",
					unread
						? "bg-primary/10 text-primary"
						: "bg-muted text-muted-foreground",
				)}
			>
				<Icon className="size-4" />
			</ItemMedia>
			<ItemContent className="gap-1">
				<ItemTitle className="w-full items-baseline justify-between gap-2">
					<span
						className={cn(
							"truncate text-sm text-foreground",
							unread ? "font-semibold" : "font-medium",
						)}
					>
						{info.label}
					</span>
					<span className="shrink-0 text-xs font-normal text-muted-foreground">
						{formatRelativeTime(notification.createdAt)}
					</span>
				</ItemTitle>
				<ItemDescription className="line-clamp-none text-sm text-muted-foreground">
					{notification.message}
				</ItemDescription>
			</ItemContent>
		</Item>
	);
}
