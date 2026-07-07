"use client";

import { Link } from "@tanstack/react-router";
import {
	CircleHelpIcon,
	CompassIcon,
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
import { useState } from "react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/components/ui/sidebar.tsx";
import { useTutorialStore } from "#/features/shared/tutorial";
import { HowItWorksDialog } from "#/features/shared/tutorial/components/how-it-works-dialog";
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
			tourId: "nav-dashboard",
		},
	],
	teaching: [
		{
			title: "Courses",
			url: "/instructor/courses",
			icon: <LibraryIcon />,
			tourId: "nav-courses",
		},
		{
			title: "Categories",
			url: "/instructor/categories",
			icon: <TagIcon />,
			tourId: "nav-categories",
		},
	],
	people: [
		{
			title: "Enrollments",
			url: "/instructor/enrollments",
			icon: <GraduationCapIcon />,
			tourId: "nav-enrollments",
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
			tourId: "nav-team",
		},
		{
			title: "Finance",
			url: "/instructor/finance",
			icon: <WalletIcon />,
			tourId: "nav-finance",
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
	const [tutorialOpen, setTutorialOpen] = useState(false);
	const replayTour = useTutorialStore((s) => s.replay);
	return (
		<Sidebar variant="inset" collapsible="icon" {...props}>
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
					items={[
						...data.overview,
						{
							title: "Take a tour",
							icon: <CompassIcon />,
							tourId: "nav-tour",
							onClick: () => replayTour("instructor"),
						},
					]}
					title="Overview"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={[
						...data.teaching,
						{
							title: "How it works",
							icon: <CircleHelpIcon />,
							onClick: () => setTutorialOpen(true),
						},
					]}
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
			<HowItWorksDialog open={tutorialOpen} onOpenChange={setTutorialOpen} />
		</Sidebar>
	);
};

export default InstructorSidebar;
