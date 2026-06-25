"use client";

import { Link } from "@tanstack/react-router";
import {
	BookIcon,
	CreditCardIcon,
	GraduationCapIcon,
	GroupIcon,
	ImageIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	StarIcon,
	UserCircleIcon,
	UsersIcon,
} from "lucide-react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import { NavSecondary } from "#/layout/nav-secondary";
import { NavUser } from "#/layout/nav-user.tsx";
import type { IUser } from "#/routes/__root";

const data = {
	overview: [
		{
			title: "Dashboard",
			url: "/admin",
			icon: <LayoutDashboardIcon />,
		},
	],
	platform: [
		{
			title: "Courses",
			url: "/admin/courses",
			icon: <LibraryIcon />,
		},
		{
			title: "Enrollments",
			url: "/admin/enrollments",
			icon: <GraduationCapIcon />,
		},
		{
			title: "Transactions",
			url: "/admin/transactions",
			icon: <CreditCardIcon />,
		},
	],
	people: [
		{
			title: "Instructors",
			url: "/admin/instructors",
			icon: <GraduationCapIcon />,
		},
		{
			title: "Students",
			url: "/admin/students",
			icon: <GroupIcon />,
		},
		{
			title: "Wishlists",
			url: "/admin/students/wishlists",
			icon: <StarIcon />,
		},
	],
	settings: [
		{
			title: "Banners",
			url: "/admin/banners",
			icon: <ImageIcon />,
		},
		{
			title: "Team",
			url: "/admin/team",
			icon: <UsersIcon />,
		},
		{
			title: "Profile",
			url: "/admin/profile",
			icon: <UserCircleIcon />,
		},
	],
};

const AdminSidebar = ({
	user,
	...props
}: React.ComponentProps<typeof Sidebar> & { user: IUser }) => {
	return (
		<Sidebar variant="inset" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<Link to="/admin">
								<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
									<BookIcon className="size-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">Linking Dreams</span>
									<span className="truncate text-xs">
										Nepal Leading Education Platform
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavSecondary items={data.overview} title="Overview" />
				<NavSecondary items={data.platform} title="Platform" />
				<NavSecondary items={data.people} title="People" />
				<NavSecondary items={data.settings} title="Settings" />
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} loginPath="/admin/login" />
			</SidebarFooter>
		</Sidebar>
	);
};

export default AdminSidebar;
