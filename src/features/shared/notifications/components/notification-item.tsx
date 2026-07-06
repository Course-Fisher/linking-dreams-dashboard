import { formatDistanceToNow } from "date-fns";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemTitle,
} from "#/components/ui/item";
import {
	NOTIFICATION_TYPE_FALLBACK,
	NOTIFICATION_TYPE_META,
} from "#/features/shared/notifications/constants";
import type { INotification } from "#/features/shared/notifications/types.ts";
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

	return (
		<Item
			className={cn("rounded-none border-b last:border-b-0", info.className)}
			size="sm"
			variant="outline"
		>
			<ItemContent>
				<ItemTitle className="w-full justify-between">
					<span>{info.label}</span>
					<span className="text-xs font-normal opacity-70">
						{formatDistanceToNow(new Date(notification.createdAt), {
							addSuffix: true,
						})}
					</span>
				</ItemTitle>
				<ItemDescription className="line-clamp-none text-foreground/90">
					{notification.message}
				</ItemDescription>
			</ItemContent>
		</Item>
	);
}
