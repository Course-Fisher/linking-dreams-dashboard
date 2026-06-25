import { Link, useLocation } from "@tanstack/react-router";
import type * as React from "react";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";

export function NavSecondary({
	items,
	title,
	disabled,
}: {
	title: string;
	items: {
		title: string;
		url: string;
		icon: React.ReactNode;
	}[];
	disabled?: boolean;
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
	const location = useLocation();

	const isActive = (url: string) => {
		const pathname = location.pathname;
		return pathname === url || pathname.startsWith(`${url}/`);
	};

	return (
		<SidebarGroup>
			<SidebarGroupLabel>{title}</SidebarGroupLabel>
			<SidebarGroupContent>
				<SidebarMenu>
					{items.map((item) =>
						disabled ? (
							<SidebarMenuItem key={item.title}>
								<SidebarMenuButton disabled>
									{item.icon}
									<span>{item.title}</span>
								</SidebarMenuButton>
							</SidebarMenuItem>
						) : (
							<SidebarMenuItem key={item.title}>
								<SidebarMenuButton asChild isActive={isActive(item.url)}>
									<Link to={item.url}>
										{item.icon}
										<span>{item.title}</span>
									</Link>
								</SidebarMenuButton>
							</SidebarMenuItem>
						),
					)}
				</SidebarMenu>
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
