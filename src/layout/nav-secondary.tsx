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
	"group/nav relative h-9 gap-2.5 rounded-lg px-2.5 text-sidebar-foreground/70 transition-colors duration-200 hover:text-sidebar-foreground data-[active=true]:bg-linear-to-r data-[active=true]:from-red-500/15 data-[active=true]:to-transparent data-[active=true]:text-sidebar-foreground data-[active=true]:shadow-[inset_0_1px_0_rgba(252,165,165,0.08)]";

const iconClass =
	"[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:transition-transform [&>svg]:duration-200 group-hover/nav:[&>svg]:scale-110 group-hover/nav:[&>svg]:-rotate-3 group-data-[active=true]/nav:[&>svg]:scale-105 text-sidebar-foreground/50 group-hover/nav:text-red-400 group-data-[active=true]/nav:text-red-400 transition-colors duration-200 inline-flex";

type NavItem = {
	title: string;
	icon: React.ReactNode;
	/** Value exposed as `data-tour` so the product tour can spotlight this item. */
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
		// The root dashboard link ("/admin", "/instructor") is a prefix of every
		// other route in that role — only match it exactly, or it'd stay "active"
		// on every page. Other items still prefix-match their nested sub-routes
		// (e.g. "Courses" stays active on a course's edit page).
		if (url === "/admin" || url === "/instructor") return false;
		if (!pathname.startsWith(`${url}/`)) return false;
		// When another item in this group matches the path more specifically
		// (e.g. "Teacher Applications" under "Teachers"), only that item wins.
		return !items.some(
			(item) =>
				item.url &&
				item.url.length > url.length &&
				(pathname === item.url || pathname.startsWith(`${item.url}/`)),
		);
	};

	return (
		<SidebarGroup>
			<SidebarGroupLabel className="gap-1.5 font-semibold text-[10px] text-sidebar-foreground/45 uppercase tracking-[0.14em]">
				<span
					aria-hidden="true"
					className="h-px w-3 shrink-0 bg-linear-to-r from-red-500/80 to-transparent"
				/>
				{title}
			</SidebarGroupLabel>
			<SidebarGroupContent>
				<SidebarMenu>
					{items.map((item, index) => (
						<SidebarMenuItem
							key={item.title}
							data-tour={item.tourId}
							className="nav-item-enter"
							style={{ animationDelay: `${index * 40}ms` }}
						>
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
										<span
											aria-hidden="true"
											className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-linear-to-b from-red-300 via-red-500 to-red-900 opacity-0 shadow-[0_0_8px_rgba(239,68,68,0.8)] transition-opacity duration-300 group-data-[active=true]/nav:opacity-100"
										/>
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
