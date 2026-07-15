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

const menuButtonClass =
	"group/nav h-9 gap-2.5 rounded-md px-2.5 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground";

const iconClass =
	"inline-flex text-sidebar-foreground/60 transition-colors group-hover/nav:text-sidebar-foreground group-data-[active=true]/nav:text-sidebar-primary [&>svg]:size-4 [&>svg]:shrink-0";

type NavItem = {
	title: string;
	icon: React.ReactNode;
	tourId?: string;
} & ({ url: string; onClick?: never } | { url?: never; onClick: () => void });

export function NavSecondary({
	items,
	title,
	disabled,
}: {
	title: string;
	items: NavItem[];
	disabled?: boolean;
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
	const location = useLocation();

	const isActive = (url: string) => {
		const pathname = location.pathname;
		if (pathname === url) return true;
		if (url === "/admin" || url === "/instructor") return false;
		if (!pathname.startsWith(`${url}/`)) return false;
		return !items.some(
			(item) =>
				item.url &&
				item.url.length > url.length &&
				(pathname === item.url || pathname.startsWith(`${item.url}/`)),
		);
	};

	return (
		<SidebarGroup>
			<SidebarGroupLabel className="text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/50">
				{title}
			</SidebarGroupLabel>
			<SidebarGroupContent>
				<SidebarMenu>
					{items.map((item) => (
						<SidebarMenuItem key={item.title} data-tour={item.tourId}>
							{disabled ? (
								<SidebarMenuButton
									disabled
									tooltip={item.title}
									className={menuButtonClass}
								>
									<span className={iconClass}>{item.icon}</span>
									<span>{item.title}</span>
								</SidebarMenuButton>
							) : item.onClick ? (
								<SidebarMenuButton
									tooltip={item.title}
									className={menuButtonClass}
									onClick={item.onClick}
								>
									<span className={iconClass}>{item.icon}</span>
									<span>{item.title}</span>
								</SidebarMenuButton>
							) : (
								<SidebarMenuButton
									asChild
									isActive={isActive(item.url)}
									tooltip={item.title}
									className={menuButtonClass}
								>
									<Link to={item.url}>
										<span className={iconClass}>{item.icon}</span>
										<span>{item.title}</span>
									</Link>
								</SidebarMenuButton>
							)}
						</SidebarMenuItem>
					))}
				</SidebarMenu>
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
