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
import { useMarkAllNotificationsRead } from "#/features/shared/notifications/mutations";
import {
	getNotificationsOptions,
	getUnreadNotificationsCountOptions,
} from "#/features/shared/notifications/queries";
import type { INotification } from "#/features/shared/notifications/types.ts";

// Wait this long after the user stops scrolling before sending the single
// mark-all-read request, so scrolling never triggers a burst of API calls.
const SCROLL_SETTLE_MS = 500;

const typeLabels: Record<string, { label: string; className: string }> = {
	announcement: {
		label: "Announcement",
		className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
	},
	review: {
		label: "Review",
		className:
			"bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
	},
	enrollment: {
		label: "Enrollment",
		className:
			"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
	},
	course_published: {
		label: "Course Published",
		className: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200",
	},
	transaction_initiated: {
		label: "Tx Initiated",
		className:
			"bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
	},
	transaction_completed: {
		label: "Tx Completed",
		className:
			"bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
	},
	welcome: {
		label: "Welcome",
		className: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
	},
};

function NotificationItem({ notification }: { notification: INotification }) {
	const info = typeLabels[notification.type] ?? {
		label: notification.type,
		className: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
	};

	return (
		<div className="flex flex-col gap-1 px-3 py-2.5 border-b last:border-b-0">
			<div className="flex items-center justify-between">
				<Badge className={info.className}>{info.label}</Badge>
				<span className="text-[10px] text-muted-foreground">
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
							variant="destructive"
							className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full p-0 text-[10px]"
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
					<div className="py-8 text-center text-sm text-muted-foreground">
						No notifications yet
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
