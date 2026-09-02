import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BellIcon, CheckCheckIcon, ListFilterIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { ItemGroup } from "#/components/ui/item";
import { Spinner } from "#/components/ui/spinner";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { notificationsSearchSchema } from "#/features/admin/notifications/schema";
import { instructorNotificationsSearchSchema } from "#/features/instructor/notifications/schema";
import { NotificationsEmptyArt } from "#/features/shared/notifications/components/notification-illustrations";
import { NotificationItem } from "#/features/shared/notifications/components/notification-item";
import { useMarkAllNotificationsRead } from "#/features/shared/notifications/mutations";
import {
	getNotificationFiltersOptions,
	getNotificationsOptions,
	getUnreadNotificationsCountOptions,
} from "#/features/shared/notifications/queries";
import { formatNumber } from "#/lib/format";
import { type MessageKey, useTranslation } from "#/lib/i18n";
import { searchDefaults } from "#/lib/search-defaults";

const READ_FILTERS = [
	{ value: "all", labelKey: "common.all" },
	{ value: "unread", labelKey: "common.unread" },
] as const satisfies ReadonlyArray<{ value: string; labelKey: MessageKey }>;

type ReadFilter = (typeof READ_FILTERS)[number]["value"];

export function NotificationBell({
	userRole,
}: {
	userRole: "admin" | "instructor" | "student";
}) {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const [readFilter, setReadFilter] = useState<ReadFilter>("all");
	const [typeFilter, setTypeFilter] = useState<string[]>([]);

	const { data: unreadData } = useQuery(getUnreadNotificationsCountOptions());
	const { data: filterOptions } = useQuery(getNotificationFiltersOptions());
	const { data: notificationsData, isLoading } = useQuery(
		getNotificationsOptions({
			limit: 20,
			isRead: readFilter === "unread" ? false : undefined,
			type: typeFilter.length > 0 ? typeFilter : undefined,
		}),
	);

	const markAllRead = useMarkAllNotificationsRead();

	const unreadCount = unreadData?.unreadCount ?? 0;
	const notifications = notificationsData?.data ?? [];

	return (
		<DropdownMenu open={open} onOpenChange={setOpen}>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="relative"
					aria-label={t("notifications.title")}
				>
					<BellIcon />
					{unreadCount > 0 && (
						<Badge className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-background bg-destructive p-0 px-1 text-[11px] font-bold text-white">
							{unreadCount > 99 ? "99+" : formatNumber(unreadCount)}
						</Badge>
					)}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-80 p-0" sideOffset={8}>
				<div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
					<span className="text-sm font-bold">{t("notifications.title")}</span>
					{unreadCount > 0 && (
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									variant="ghost"
									size="icon-sm"
									disabled={markAllRead.isPending}
									onClick={() => markAllRead.mutate()}
									aria-label={t("notifications.markAllRead")}
								>
									<CheckCheckIcon />
								</Button>
							</TooltipTrigger>
							<TooltipContent>{t("notifications.markAllRead")}</TooltipContent>
						</Tooltip>
					)}
				</div>

				<div className="flex items-center justify-between gap-2 border-b px-2 py-1.5">
					<ToggleGroup
						type="single"
						variant="outline"
						size="sm"
						value={readFilter}
						onValueChange={(value) => {
							if (value) setReadFilter(value as ReadFilter);
						}}
					>
						{READ_FILTERS.map((f) => (
							<ToggleGroupItem
								key={f.value}
								value={f.value}
								className="h-7 px-2.5 text-xs"
							>
								{t(f.labelKey)}
								{f.value === "unread" &&
									unreadCount > 0 &&
									` (${formatNumber(unreadCount)})`}
							</ToggleGroupItem>
						))}
					</ToggleGroup>

					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button
								variant="ghost"
								size="icon-sm"
								className="relative shrink-0"
								aria-label={t("notifications.allTypes")}
							>
								<ListFilterIcon />
								{typeFilter.length > 0 && (
									<Badge className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-background bg-primary p-0 px-1 text-[10px] font-bold">
										{typeFilter.length}
									</Badge>
								)}
								<span className="sr-only">Filter by notification type</span>
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align="end"
							className="max-h-72 w-64 overflow-y-auto"
						>
							{(filterOptions?.types ?? []).map((item) => (
								<DropdownMenuCheckboxItem
									key={item.value}
									checked={typeFilter.includes(item.value)}
									onSelect={(e) => e.preventDefault()}
									onCheckedChange={(checked) =>
										setTypeFilter((prev) =>
											checked
												? [...prev, item.value]
												: prev.filter((value) => value !== item.value),
										)
									}
								>
									<span className="min-w-0 flex-1 truncate">{item.label}</span>
								</DropdownMenuCheckboxItem>
							))}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>

				{isLoading ? (
					<div className="flex items-center justify-center py-8">
						<Spinner />
					</div>
				) : notifications.length === 0 ? (
					<div className="flex flex-col items-center gap-1 py-6 text-center">
						<NotificationsEmptyArt className="w-28" />
						<p className="text-sm font-medium">
							{readFilter === "unread"
								? t("notifications.emptyUnread")
								: t("notifications.emptyAll")}
						</p>
						<p className="text-xs text-muted-foreground">
							{readFilter === "unread"
								? t("notifications.emptyUnreadHint")
								: t("notifications.emptyAllHint")}
						</p>
					</div>
				) : (
					<ItemGroup className="max-h-80 gap-0 overflow-y-auto has-data-[size=sm]:gap-0">
						{notifications.map((notification) => (
							<NotificationItem
								key={notification.id}
								notification={notification}
								role={userRole}
								onNavigate={() => setOpen(false)}
							/>
						))}
					</ItemGroup>
				)}

				{(userRole === "admin" || userRole === "instructor") && (
					<div className="border-t p-1.5">
						<Button
							variant="ghost"
							size="sm"
							className="w-full justify-center text-xs"
							asChild
						>
							{userRole === "admin" ? (
								<Link
									to="/admin/notifications"
									search={searchDefaults(notificationsSearchSchema)}
									onClick={() => setOpen(false)}
								>
									{t("notifications.viewAll")}
								</Link>
							) : (
								<Link
									to="/instructor/notifications"
									search={searchDefaults(instructorNotificationsSearchSchema)}
									onClick={() => setOpen(false)}
								>
									{t("notifications.viewAll")}
								</Link>
							)}
						</Button>
					</div>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
