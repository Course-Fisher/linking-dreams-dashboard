"use client";

import { Link } from "@tanstack/react-router";
import {
	CircleHelpIcon,
	FingerprintIcon,
	GraduationCapIcon,
	KeyRoundIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	SettingsIcon,
	ShieldIcon,
	TagIcon,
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
import { useTutorialPreferenceStore } from "#/features/shared/tutorial";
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
	],
	management: [
		{
			title: "Members",
			url: "/instructor/members",
			icon: <UsersIcon />,
			tourId: "nav-team",
		},
		{
			title: "Roles",
			url: "/instructor/roles",
			icon: <ShieldIcon />,
		},
	],
	finance: [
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
	profileImage,
	isOnboarded,
	...props
}: React.ComponentProps<typeof Sidebar> & {
	user: IUser;
	/** Verified instructor profile photo, shown instead of the initials avatar. */
	profileImage?: string | null;
	isOnboarded: boolean;
}) => {
	const [tutorialOpen, setTutorialOpen] = useState(false);
	const howItWorksEnabled = useTutorialPreferenceStore(
		(s) => s.howItWorksEnabled,
	);
	const howItWorksSeen = useTutorialPreferenceStore((s) => s.howItWorksSeen);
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
					items={data.overview}
					title="Overview"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={[
						...data.teaching,
						...(howItWorksEnabled && !howItWorksSeen
							? [
									{
										title: "How it works",
										icon: <CircleHelpIcon />,
										onClick: () => setTutorialOpen(true),
									},
								]
							: []),
					]}
					title="Courses"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.people}
					title="Enrollments"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.finance}
					title="Finance"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.management}
					title="Administration"
					disabled={!isOnboarded}
				/>
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={user}
					image={profileImage}
					links={[
						{
							title: "Profile",
							url: "/instructor/profile",
							icon: <UserCircleIcon />,
						},
						{
							title: "Passkeys",
							url: "/instructor/passkeys",
							icon: <FingerprintIcon />,
						},
						{
							title: "Change password",
							url: "/instructor/change-password",
							icon: <KeyRoundIcon />,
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
