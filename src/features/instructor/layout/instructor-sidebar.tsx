"use client";

import { Link } from "@tanstack/react-router";
import {
	GraduationCapIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	SettingsIcon,
	TagIcon,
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
			url: "/instructor",
			icon: <LayoutDashboardIcon />,
		},
	],
	teaching: [
		{
			title: "Courses",
			url: "/instructor/courses",
			icon: <LibraryIcon />,
		},
		{
			title: "Categories",
			url: "/instructor/categories",
			icon: <TagIcon />,
		},
	],
	people: [
		{
			title: "Enrollments",
			url: "/instructor/enrollments",
			icon: <GraduationCapIcon />,
		},
		{
			title: "Refunds",
			url: "/instructor/refunds",
			icon: <UndoIcon />,
		},
		{
			title: "Team",
			url: "/instructor/team",
			icon: <UsersIcon />,
		},
		{
			title: "Finance",
			url: "/instructor/finance",
			icon: <WalletIcon />,
		},
	],
};

const InstructorSidebar = ({
	user,
	isOnboarded,
	...props
}: React.ComponentProps<typeof Sidebar> & {
	user: IUser;
	isOnboarded: boolean;
}) => {
	return (
		<Sidebar variant="inset" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<Link to="/instructor">
								<BrandLogo />
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavSecondary
					items={data.overview}
					title="Overview"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.teaching}
					title="Teaching"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.people}
					title="People"
					disabled={!isOnboarded}
				/>
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={user}
					showChangePassword={false}
					links={[
						{
							title: "Profile",
							url: "/instructor/profile",
							icon: <UserCircleIcon />,
						},
						{
							title: "Settings",
							url: "/instructor/settings",
							icon: <SettingsIcon />,
						},
					]}
				/>
			</SidebarFooter>
		</Sidebar>
	);
};

export default InstructorSidebar;
