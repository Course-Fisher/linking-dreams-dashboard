"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BellIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { SidebarMenuButton, SidebarMenuItem } from "#/components/ui/sidebar";
import { getUnreadNotificationsCountOptions } from "#/features/common/api/notifications";

interface SidebarNotificationItemProps {
	baseUrl: string;
}

export function SidebarNotificationItem({
	baseUrl,
}: SidebarNotificationItemProps) {
	const { data } = useQuery(getUnreadNotificationsCountOptions());
	const unreadCount = data?.unreadCount ?? 0;

	return (
		<SidebarMenuItem>
			<SidebarMenuButton asChild>
				<Link to={baseUrl}>
					<BellIcon />
					<span>Notifications</span>
					{unreadCount > 0 && (
						<Badge className="ml-auto bg-primary text-primary-foreground min-w-5 h-5 flex items-center justify-center rounded-full px-1.5 text-xs">
							{unreadCount > 99 ? "99+" : unreadCount}
						</Badge>
					)}
				</Link>
			</SidebarMenuButton>
		</SidebarMenuItem>
	);
}
