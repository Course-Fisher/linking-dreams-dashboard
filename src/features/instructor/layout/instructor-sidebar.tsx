"use client";

import { Link } from "@tanstack/react-router";
import {
	BookIcon,
	ClipboardCheckIcon,
	GraduationCapIcon,
	GroupIcon,
	LayoutDashboardIcon,
	LibraryIcon,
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
	dashboard: [
		{
			title: "Dashboard",
			url: "/instructor",
			icon: <LayoutDashboardIcon />,
		},
	],
	onboarding: [
		{
			title: "Onboarding",
			url: "/instructor/onboarding",
			icon: <ClipboardCheckIcon />,
		},
	],
	profile: [
		{
			title: "Profile",
			url: "/instructor/profile",
			icon: <UserCircleIcon />,
		},
	],
	team: [
		{
			title: "Team",
			url: "/instructor/team",
			icon: <UsersIcon />,
		},
	],
	enrollments: [
		{
			title: "Enrollments",
			url: "/instructor/enrollments",
			icon: <GraduationCapIcon />,
		},
	],
	students: [
		{
			title: "Students",
			url: "/instructor/students",
			icon: <GroupIcon />,
		},
	],
	courses: [
		{
			title: "Courses",
			url: "/instructor/courses",
			icon: <LibraryIcon />,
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
				<NavSecondary
					items={data.dashboard}
					title="Overview"
					disabled={!isOnboarded}
				/>
				{!isOnboarded && (
					<NavSecondary items={data.onboarding} title="Get Started" />
				)}
				<NavSecondary
					items={data.courses}
					title="Courses Management"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.profile}
					title="Profile Management"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.team}
					title="Team Management"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.enrollments}
					title="Enrollments"
					disabled={!isOnboarded}
				/>
				{/* <NavSecondary items={data.students} title="Students Management" /> */}
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} />
			</SidebarFooter>
		</Sidebar>
	);
};

export default InstructorSidebar;
