"use client";

import { Link } from "@tanstack/react-router";
import { ChevronsUpDownIcon, KeyRoundIcon, LogOutIcon } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { ChangePasswordDialog } from "#/components/shared/change-password-dialog";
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
import { useSignOut } from "#/hooks/use-sign-out";
import type { IUser } from "#/routes/__root";

type NavLink = {
	title: string;
	url: string;
	icon: React.ReactNode;
};

export function NavUser({
	user,
	loginPath = "/login",
	links,
	showChangePassword = true,
}: {
	user: IUser;
	loginPath?: "/login" | "/admin/login";
	links?: NavLink[];
	showChangePassword?: boolean;
}) {
	const { isMobile } = useSidebar();
	const [isPasswordOpen, setIsPasswordOpen] = useState(false);
	const handleSignOut = useSignOut(loginPath);

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							size="lg"
							className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
						>
							<Avatar className="h-8 w-8 rounded-lg">
								<AvatarImage src="/logo192.png" alt={user.name} />
								<AvatarFallback className="rounded-lg">CN</AvatarFallback>
							</Avatar>
							<div className="grid flex-1 text-left text-sm leading-tight">
								<span className="truncate font-medium">{user.name}</span>
								<span className="truncate text-xs">{user.email}</span>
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
								<Avatar className="h-8 w-8 rounded-lg">
									<AvatarImage src="/logo192.png" alt={user.name} />
									<AvatarFallback className="rounded-lg">CN</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">{user.name}</span>
									<span className="truncate text-xs">{user.email}</span>
								</div>
							</div>
						</DropdownMenuLabel>
						<DropdownMenuSeparator />
						{links && links.length > 0 && (
							<>
								<DropdownMenuGroup>
									{links.map((link) => (
										<DropdownMenuItem key={link.url} asChild>
											<Link to={link.url}>
												{link.icon}
												{link.title}
											</Link>
										</DropdownMenuItem>
									))}
								</DropdownMenuGroup>
								<DropdownMenuSeparator />
							</>
						)}
						{showChangePassword && (
							<>
								<DropdownMenuGroup>
									<DropdownMenuItem
										onSelect={(e) => {
											e.preventDefault();
											setIsPasswordOpen(true);
										}}
									>
										<KeyRoundIcon />
										Change password
									</DropdownMenuItem>
								</DropdownMenuGroup>
								<DropdownMenuSeparator />
							</>
						)}
						<DropdownMenuItem variant="destructive" onClick={handleSignOut}>
							<LogOutIcon />
							Log out
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>

			{showChangePassword && (
				<ChangePasswordDialog
					open={isPasswordOpen}
					onOpenChange={setIsPasswordOpen}
				/>
			)}
		</SidebarMenu>
	);
}
