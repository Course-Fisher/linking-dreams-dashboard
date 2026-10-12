import { Link, useLocation } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";
import type * as React from "react";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/components/ui/collapsible.tsx";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuBadge,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "#/components/ui/sidebar.tsx";
import {
	useClearNavUnread,
	useNavUnreadCounts,
} from "#/features/shared/notifications/nav-badges";
import { usePermissions } from "#/features/shared/organization/use-permission";
import { useSidebarGroupsStore } from "#/layout/sidebar-groups-store";
import { type MessageKey, useTranslation } from "#/lib/i18n";

const menuButtonClass =
	"group/nav h-9 gap-2.5 rounded-md px-2.5 text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground";

const iconClass =
	"inline-flex text-sidebar-foreground/60 transition-colors group-hover/nav:text-sidebar-foreground group-data-[active=true]/nav:text-sidebar-primary [&>svg]:size-4 [&>svg]:shrink-0";

type NavItem = {
	titleKey: MessageKey;
	icon: React.ReactNode;
	tourId?: string;
	resource?: string;
	badgeResource?: string;
	navAction?: string;
} & ({ url: string; onClick?: never } | { url?: never; onClick: () => void });

export function NavSecondary({
	items,
	titleKey,
	disabled,
}: {
	titleKey: MessageKey;
	items: NavItem[];
	disabled?: boolean;
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
	const location = useLocation();
	const { t } = useTranslation();
	const { can, isReady } = usePermissions();
	const unreadFor = useNavUnreadCounts();
	const { isMobile, setOpenMobile, state } = useSidebar();

	const open = useSidebarGroupsStore((s) => !s.collapsed[titleKey]);
	const toggleGroup = useSidebarGroupsStore((s) => s.toggle);
	const handleOpenChange = (next: boolean) => toggleGroup(titleKey, next);

	const closeOnMobile = () => {
		if (isMobile) setOpenMobile(false);
	};

	const visible = items.filter(
		(item) => !item.resource || can(item.resource, item.navAction ?? "read"),
	);

	const isActive = (url: string) => {
		const pathname = location.pathname;
		if (pathname === url) return true;
		if (url === "/admin" || url === "/instructor") return false;
		if (!pathname.startsWith(`${url}/`)) return false;
		return !visible.some(
			(item) =>
				item.url &&
				item.url.length > url.length &&
				(pathname === item.url || pathname.startsWith(`${item.url}/`)),
		);
	};

	const activeItem = visible.find((item) => item.url && isActive(item.url));
	useClearNavUnread(
		activeItem?.badgeResource ?? activeItem?.resource,
		isReady && !!activeItem,
	);

	if (!isReady || visible.length === 0) return null;

	const iconMode = state === "collapsed" && !isMobile;
	const groupHasActive = visible.some((item) => item.url && isActive(item.url));
	const effectiveOpen = iconMode || open || groupHasActive;
	const isCollapsible = visible.length > 1;

	const menu = (
		<SidebarMenu>
			{visible.map((item) => {
				const title = t(item.titleKey);
				const unread = unreadFor(item.badgeResource ?? item.resource);
				return (
					<SidebarMenuItem key={item.titleKey} data-tour={item.tourId}>
						{disabled ? (
							<SidebarMenuButton
								disabled
								tooltip={title}
								className={menuButtonClass}
							>
								<span className={iconClass}>{item.icon}</span>
								<span>{title}</span>
							</SidebarMenuButton>
						) : item.onClick ? (
							<SidebarMenuButton
								tooltip={title}
								className={menuButtonClass}
								onClick={() => {
									closeOnMobile();
									item.onClick();
								}}
							>
								<span className={iconClass}>{item.icon}</span>
								<span>{title}</span>
							</SidebarMenuButton>
						) : (
							<SidebarMenuButton
								asChild
								isActive={isActive(item.url)}
								tooltip={title}
								className={menuButtonClass}
							>
								<Link to={item.url} onClick={closeOnMobile}>
									<span className={iconClass}>{item.icon}</span>
									<span>{title}</span>
								</Link>
							</SidebarMenuButton>
						)}
						{unread > 0 && (
							<SidebarMenuBadge className="bg-primary text-primary-foreground">
								{unread > 99 ? "99+" : unread}
							</SidebarMenuBadge>
						)}
					</SidebarMenuItem>
				);
			})}
		</SidebarMenu>
	);

	if (!isCollapsible) {
		return (
			<SidebarGroup>
				<SidebarGroupLabel className="text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/50">
					{t(titleKey)}
				</SidebarGroupLabel>
				<SidebarGroupContent>{menu}</SidebarGroupContent>
			</SidebarGroup>
		);
	}

	return (
		<Collapsible open={effectiveOpen} onOpenChange={handleOpenChange} asChild>
			<SidebarGroup>
				<CollapsibleTrigger asChild disabled={iconMode}>
					<SidebarGroupLabel className="group/label flex w-full cursor-pointer items-center justify-between text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/50 transition-colors hover:text-sidebar-foreground/80">
						{t(titleKey)}
						<ChevronRightIcon className="size-3.5 shrink-0 transition-transform duration-200 group-data-[state=open]/label:rotate-90 group-data-[collapsible=icon]:hidden" />
					</SidebarGroupLabel>
				</CollapsibleTrigger>
				<CollapsibleContent>
					<SidebarGroupContent>{menu}</SidebarGroupContent>
				</CollapsibleContent>
			</SidebarGroup>
		</Collapsible>
	);
}
