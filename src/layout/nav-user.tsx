"use client";

import { Link } from "@tanstack/react-router";
import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react";
import type React from "react";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "#/components/ui/avatar.tsx";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu.tsx";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "#/components/ui/sidebar.tsx";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { usePermissions } from "#/features/shared/organization/use-permission";
import { useSignOut } from "#/hooks/use-sign-out";
import { type MessageKey, useTranslation } from "#/lib/i18n";
import type { IUser } from "#/routes/__root";

type NavLink = {
	titleKey: MessageKey;
	url: string;
	icon: React.ReactNode;
	resource?: string;
	navAction?: string;
};

export function NavUser({
	user,
	image,
	loginPath = "/login",
	links,
}: {
	user: IUser;
	image?: string | null;
	loginPath?: "/login" | "/admin/login";
	links?: NavLink[];
}) {
	const { isMobile, setOpenMobile } = useSidebar();
	const handleSignOut = useSignOut(loginPath);
	const { t } = useTranslation();
	const { can, isReady } = usePermissions();
	const visibleLinks = (links ?? []).filter(
		(link) =>
			!link.resource ||
			(isReady && can(link.resource, link.navAction ?? "read")),
	);
	const persona = usePersona();
	const handle =
		persona === "admin"
			? (user.displayUsername ?? user.username ?? user.email)
			: user.email;
	const initials = user.name
		.split(" ")
		.map((part) => part[0])
		.slice(0, 2)
		.join("")
		.toUpperCase();

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							size="lg"
							className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
						>
							<Avatar className="h-8 w-8 rounded-full">
								{image && <AvatarImage src={image} alt={user.name} />}
								<AvatarFallback className="rounded-full">
									{initials}
								</AvatarFallback>
							</Avatar>
							<div className="grid flex-1 text-left text-sm leading-tight">
								<span className="truncate font-medium">{user.name}</span>
								<span className="truncate text-xs">{handle}</span>
							</div>
							<ChevronsUpDownIcon className="ml-auto size-4" />
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
						side={isMobile ? "bottom" : "right"}
						align="end"
						sideOffset={4}
					>
						<DropdownMenuLabel className="p-0 font-normal">
							<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
								<Avatar className="h-8 w-8 rounded-full">
									{image && <AvatarImage src={image} alt={user.name} />}
									<AvatarFallback className="rounded-full">
										{initials}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">{user.name}</span>
									<span className="truncate text-xs">{handle}</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						{visibleLinks.length > 0 && (
							<>
								<DropdownMenuGroup>
									{visibleLinks.map((link) => (
										<DropdownMenuItem key={link.url} asChild>
											<Link
												to={link.url}
												onClick={() => {
													if (isMobile) setOpenMobile(false);
												}}
											>
												{link.icon}
												{t(link.titleKey)}
											</Link>
										</DropdownMenuItem>
									))}
								</DropdownMenuGroup>
								<DropdownMenuSeparator />
							</>
						)}
						<DropdownMenuItem variant="destructive" onClick={handleSignOut}>
							<LogOutIcon />
							{t("common.logOut")}
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
