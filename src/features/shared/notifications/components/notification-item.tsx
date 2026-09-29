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
import type { INotification } from "#/features/shared/notifications/types.ts";
import { formatRelativeTime } from "#/lib/date";
import { cn } from "#/lib/utils";

function typeMeta(type: string) {
	return (
		NOTIFICATION_TYPE_META[type as keyof typeof NOTIFICATION_TYPE_META] ??
		NOTIFICATION_TYPE_FALLBACK
	);
}

function resolveLink(
	notification: INotification,
	role: "admin" | "instructor" | "student",
) {
	const id = notification.relatedId;
	if (id == null) return null;

	if (role === "admin") {
		switch (notification.type) {
			case "enrollment":
			case "course_completed":
				return {
					to: "/admin/enrollments",
					search: { enrollmentId: String(id) },
				} as const;
			case "transaction_initiated":
			case "transaction_completed":
				return {
					to: "/admin/transactions",
					search: { transactionId: String(id) },
				} as const;
			case "refund_requested":
			case "refund_approved":
			case "refund_rejected":
				return {
					to: "/admin/refunds",
					search: { refundId: String(id) },
				} as const;
			case "course_rejected":
			case "course_review_reply":
				return {
					to: "/admin/courses/$courseId/edit",
					params: { courseId: String(id) },
					search: { tab: "review" },
				} as const;
			case "course_published":
			case "course_unpublished":
			case "review":
				return {
					to: "/admin/courses/$courseId/edit",
					params: { courseId: String(id) },
				} as const;
			case "instructor_application":
			case "instructor_approved":
				return {
					to: "/admin/instructors/$instructorId",
					params: { instructorId: String(id) },
				} as const;
			default:
				return null;
		}
	}

	if (role === "instructor") {
		switch (notification.type) {
			case "enrollment":
			case "course_completed":
				return {
					to: "/instructor/enrollments",
					search: { enrollmentId: String(id) },
				} as const;
			case "course_rejected":
			case "course_review_reply":
				return {
					to: "/instructor/courses/$courseId/edit",
					params: { courseId: String(id) },
					search: { tab: "review" },
				} as const;
			case "course_published":
			case "course_unpublished":
			case "review":
				return {
					to: "/instructor/courses/$courseId/edit",
					params: { courseId: String(id) },
				} as const;
			case "transaction_initiated":
			case "transaction_completed":
			case "refund_requested":
				return { to: "/instructor/finance" } as const;
			default:
				return null;
		}
	}

	return null;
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
	const link = resolveLink(notification, role);

	function handleClick() {
		if (unread) markRead.mutate(notification.id);
		if (link) {
			// biome-ignore lint/suspicious/noExplicitAny: `to` is a union of literal routes resolved at runtime, not statically known here.
			navigate(link as any);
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
