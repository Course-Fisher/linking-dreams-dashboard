"use client";

import { Link } from "@tanstack/react-router";
import {
	CircleHelpIcon,
	GraduationCapIcon,
	GroupIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	SettingsIcon,
	ShieldIcon,
	TagIcon,
	TicketPercentIcon,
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
import { HowItWorksDialog } from "#/features/shared/tutorial/components/how-it-works-dialog";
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
	learning: [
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
	],
	finance: [
		{
			title: "Finance",
			url: "/admin/finance",
			icon: <WalletIcon />,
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
	],
	people: [
		{
			title: "Students",
			url: "/admin/students",
			icon: <GroupIcon />,
		},
		{
			title: "Enrollments",
			url: "/admin/enrollments",
			icon: <GraduationCapIcon />,
		},
		{
			title: "Teachers",
			url: "/admin/instructors",
			icon: <GraduationCapIcon />,
		},
	],
	administration: [
		{
			title: "Users",
			url: "/admin/users",
			icon: <UsersIcon />,
		},
		{
			title: "Roles",
			url: "/admin/roles",
			icon: <ShieldIcon />,
		},
	],
	userLinks: [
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
	const [tutorialOpen, setTutorialOpen] = useState(false);
	return (
		<Sidebar variant="inset" collapsible="icon" {...props}>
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
				<NavSecondary
					items={[
						...data.learning,
						{
							title: "How it works",
							icon: <CircleHelpIcon />,
							onClick: () => setTutorialOpen(true),
						},
					]}
					title="Learning"
				/>
				<NavSecondary items={data.finance} title="Finance" />
				<NavSecondary items={data.people} title="People" />
				<NavSecondary items={data.administration} title="Administration" />
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={user} loginPath="/admin/login" links={data.userLinks} />
			</SidebarFooter>
			<HowItWorksDialog open={tutorialOpen} onOpenChange={setTutorialOpen} />
		</Sidebar>
	);
};

export default AdminSidebar;
