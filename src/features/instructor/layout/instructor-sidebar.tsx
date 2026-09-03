"use client";

import { Link } from "@tanstack/react-router";
import {
	BellIcon,
	BookOpenIcon,
	FingerprintIcon,
	GraduationCapIcon,
	KeyRoundIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	MessagesSquareIcon,
	RadioIcon,
	SettingsIcon,
	TagIcon,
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
import type { MessageKey } from "#/lib/i18n";
import type { IUser } from "#/routes/__root";

type SidebarLink = {
	titleKey: MessageKey;
	url: string;
	icon: React.ReactNode;
	tourId?: string;
};

const data = {
	today: [
		{
			titleKey: "nav.dashboard",
			url: "/instructor",
			icon: <LayoutDashboardIcon />,
			tourId: "nav-dashboard",
		},
		{
			titleKey: "nav.classes",
			url: "/instructor/classes",
			icon: <RadioIcon />,
			tourId: "nav-classes",
		},
	],
	catalog: [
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
	students: [
		{
			titleKey: "nav.students",
			url: "/instructor/students",
			icon: <UsersIcon />,
			tourId: "nav-students",
		},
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
	communication: [
		{
			titleKey: "nav.chats",
			url: "/instructor/chats",
			icon: <MessagesSquareIcon />,
		},
		{
			titleKey: "nav.notifications",
			url: "/instructor/notifications",
			icon: <BellIcon />,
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
					items={data.today}
					titleKey="nav.group.today"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.catalog}
					titleKey="nav.group.catalog"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.students}
					titleKey="nav.group.students"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.finance}
					titleKey="nav.group.finance"
					disabled={!isOnboarded}
				/>
				<NavSecondary
					items={data.communication}
					titleKey="nav.group.communication"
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
		</Sidebar>
	);
};

export default InstructorSidebar;
