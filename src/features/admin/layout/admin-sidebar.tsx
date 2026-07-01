"use client";

import { Link } from "@tanstack/react-router";
import {
	GraduationCapIcon,
	GroupIcon,
	ImageIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	SettingsIcon,
	TagIcon,
	TicketPercentIcon,
	UndoIcon,
	UserCircleIcon,
	UsersIcon,
	WalletIcon,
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
import { BrandLogo } from "#/layout/brand-logo";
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
			title: "Categories",
			url: "/admin/categories",
			icon: <TagIcon />,
		},
		{
			title: "Enrollments",
			url: "/admin/enrollments",
			icon: <GraduationCapIcon />,
		},
		{
			title: "Coupons",
			url: "/admin/coupons",
			icon: <TicketPercentIcon />,
		},
		{
			title: "Refunds",
			url: "/admin/refunds",
			icon: <UndoIcon />,
		},
		{
			title: "Finance",
			url: "/admin/finance",
			icon: <WalletIcon />,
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
		{
			title: "Settings",
			url: "/admin/settings",
			icon: <SettingsIcon />,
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
								<BrandLogo />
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
