import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { BellIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { Spinner } from "#/components/ui/spinner";
import { NotificationsEmptyArt } from "#/features/shared/notifications/components/notification-illustrations";
import {
	NOTIFICATION_TYPE_FALLBACK,
	NOTIFICATION_TYPE_META,
} from "#/features/shared/notifications/constants";
import { useMarkAllNotificationsRead } from "#/features/shared/notifications/mutations";
import {
	getNotificationsOptions,
	getUnreadNotificationsCountOptions,
} from "#/features/shared/notifications/queries";
import type { INotification } from "#/features/shared/notifications/types.ts";

// Wait this long after the user stops scrolling before sending the single
// mark-all-read request, so scrolling never triggers a burst of API calls.
const SCROLL_SETTLE_MS = 500;

function typeMeta(type: string) {
	return (
		NOTIFICATION_TYPE_META[type as keyof typeof NOTIFICATION_TYPE_META] ??
		NOTIFICATION_TYPE_FALLBACK
	);
}

function NotificationItem({ notification }: { notification: INotification }) {
	const info = typeMeta(notification.type);

	return (
		<div className="flex flex-col gap-1 px-3 py-2.5 border-b last:border-b-0">
			<div className="flex items-center justify-between">
				<Badge className={info.className}>{info.label}</Badge>
				<span className="text-xs text-muted-foreground">
					{formatDistanceToNow(new Date(notification.createdAt), {
						addSuffix: true,
					})}
				</span>
			</div>
			<p className="text-sm leading-snug text-foreground">
				{notification.message}
			</p>
		</div>
	);
}

export function NotificationBell({
	userRole: _userRole,
}: {
	userRole: "admin" | "instructor" | "student";
}) {
	const [open, setOpen] = useState(false);

	const { data: unreadData } = useQuery(getUnreadNotificationsCountOptions());
	const { data: notificationsData, isLoading } = useQuery(
		getNotificationsOptions({ limit: 20 }),
	);

	const markAllRead = useMarkAllNotificationsRead();

	const unreadCount = unreadData?.unreadCount ?? 0;
	const notifications = notificationsData?.data ?? [];
	const hasUnread = notifications.some((n) => !n.isRead);

	// Debounce timer for the scroll-settle trigger, and a guard so we send the
	// batched mark-all-read at most once per time the panel is opened.
	const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
	const hasMarkedRef = useRef(false);

	const markRead = () => {
		if (hasMarkedRef.current || !hasUnread) return;
		hasMarkedRef.current = true;
		markAllRead.mutate();
	};

	const clearScrollTimer = () => {
		if (scrollTimer.current) {
			clearTimeout(scrollTimer.current);
			scrollTimer.current = null;
		}
	};

	// Fire the single batched request only after scrolling has settled.
	const handleScroll = () => {
		if (hasMarkedRef.current || !hasUnread) return;
		clearScrollTimer();
		scrollTimer.current = setTimeout(markRead, SCROLL_SETTLE_MS);
	};

	const handleOpenChange = (isOpen: boolean) => {
		setOpen(isOpen);
		if (isOpen) {
			// New viewing session — allow one batched mark-all-read.
			hasMarkedRef.current = false;
		} else {
			// Fallback for short lists that never scroll: still clear unread in a
			// single call when the panel closes.
			clearScrollTimer();
			markRead();
		}
	};

	// Clean up a pending debounce timer on unmount.
	useEffect(() => {
		return () => {
			if (scrollTimer.current) clearTimeout(scrollTimer.current);
		};
	}, []);

	return (
		<DropdownMenu open={open} onOpenChange={handleOpenChange}>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="icon" className="relative">
					<BellIcon className="size-5" />
					{unreadCount > 0 && (
						<Badge
							className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-background bg-destructive p-0 px-1 text-[11px] font-semibold text-white"
						>
							{unreadCount > 99 ? "99+" : unreadCount}
						</Badge>
					)}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-80 p-0" sideOffset={8}>
				<div className="flex items-center justify-between px-3 py-2.5 border-b">
					<span className="text-sm font-semibold">Notifications</span>
					<span className="text-xs text-muted-foreground">
						{unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
					</span>
				</div>
				{isLoading ? (
					<div className="flex items-center justify-center py-8">
						<Spinner className="size-5" />
					</div>
				) : notifications.length === 0 ? (
					<div className="flex flex-col items-center gap-1 py-6 text-center">
						<NotificationsEmptyArt className="w-28" />
						<p className="text-sm font-medium">You're all caught up</p>
						<p className="text-xs text-muted-foreground">
							No notifications yet
						</p>
					</div>
				) : (
					<div className="max-h-80 overflow-y-auto" onScroll={handleScroll}>
						{notifications.map((notification) => (
							<NotificationItem
								key={notification.id}
								notification={notification}
							/>
						))}
					</div>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
