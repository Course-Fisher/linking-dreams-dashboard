"use client";

import { Link } from "@tanstack/react-router";
import {
	BookOpenIcon,
	CircleHelpIcon,
	FingerprintIcon,
	GraduationCapIcon,
	KeyRoundIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	SettingsIcon,
	TagIcon,
	UserCircleIcon,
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
import type { MessageKey } from "#/lib/i18n";
import type { IUser } from "#/routes/__root";

type SidebarLink = {
	titleKey: MessageKey;
	url: string;
	icon: React.ReactNode;
	tourId?: string;
};

const data = {
	overview: [
		{
			titleKey: "nav.dashboard",
			url: "/instructor",
			icon: <LayoutDashboardIcon />,
			tourId: "nav-dashboard",
		},
	],
	teaching: [
		{
			titleKey: "nav.courses",
			url: "/instructor/courses",
			icon: <LibraryIcon />,
			tourId: "nav-courses",
		},
		{
			titleKey: "nav.categories",
			url: "/instructor/categories",
			icon: <TagIcon />,
			tourId: "nav-categories",
		},
	],
	people: [
		{
			titleKey: "nav.enrollments",
			url: "/instructor/enrollments",
			icon: <GraduationCapIcon />,
			tourId: "nav-enrollments",
		},
	],
	finance: [
		{
			titleKey: "nav.finance",
			url: "/instructor/finance",
			icon: <WalletIcon />,
			tourId: "nav-finance",
		},
		{
			titleKey: "nav.statement",
			url: "/instructor/finance/statement",
			icon: <BookOpenIcon />,
		},
	],
} satisfies Record<string, SidebarLink[]>;

const InstructorSidebar = ({
	user,
	profileImage,
	isOnboarded,
	...props
}: React.ComponentProps<typeof Sidebar> & {
	user: IUser;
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
					titleKey="nav.group.overview"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={[
						...data.teaching,
						...(howItWorksEnabled && !howItWorksSeen
							? [
									{
										titleKey: "nav.howItWorks" as const,
										icon: <CircleHelpIcon />,
										onClick: () => setTutorialOpen(true),
									},
								]
							: []),
					]}
					titleKey="nav.group.teaching"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.people}
					titleKey="nav.group.enrollments"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.finance}
					titleKey="nav.group.finance"
					disabled={!isOnboarded}
				/>
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={user}
					image={profileImage}
					links={[
						{
							titleKey: "nav.profile",
							url: "/instructor/profile",
							icon: <UserCircleIcon />,
						},
						{
							titleKey: "nav.passkeys",
							url: "/instructor/passkeys",
							icon: <FingerprintIcon />,
						},
						{
							titleKey: "nav.changePassword",
							url: "/instructor/change-password",
							icon: <KeyRoundIcon />,
						},
						{
							titleKey: "nav.settings",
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
