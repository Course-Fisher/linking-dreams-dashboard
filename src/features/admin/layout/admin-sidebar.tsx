"use client";

import { Link } from "@tanstack/react-router";
import {
	CircleHelpIcon,
	FileTextIcon,
	FingerprintIcon,
	GraduationCapIcon,
	GroupIcon,
	KeyRoundIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	MessageCircleQuestionIcon,
	PhoneIcon,
	ReceiptTextIcon,
	SettingsIcon,
	ShieldCheckIcon,
	ShieldIcon,
	TagIcon,
	TicketPercentIcon,
	UserCircleIcon,
	UsersIcon,
	VideoIcon,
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
			url: "/admin",
			icon: <LayoutDashboardIcon />,
			tourId: "nav-dashboard",
		},
	],
	learning: [
		{
			title: "Courses",
			url: "/admin/courses",
			icon: <LibraryIcon />,
			tourId: "nav-courses",
		},
		{
			title: "Categories",
			url: "/admin/categories",
			icon: <TagIcon />,
			tourId: "nav-categories",
		},
		{
			title: "Live Classes",
			url: "/admin/live-classes",
			icon: <VideoIcon />,
			tourId: "nav-live-classes",
		},
	],
	finance: [
		{
			title: "Finance",
			url: "/admin/finance",
			icon: <WalletIcon />,
			tourId: "nav-finance",
		},
		{
			title: "Transactions",
			url: "/admin/transactions",
			icon: <ReceiptTextIcon />,
		},
		{
			title: "Coupons",
			url: "/admin/coupons",
			icon: <TicketPercentIcon />,
		},
	],
	content: [
		{
			title: "FAQs",
			url: "/admin/faqs",
			icon: <MessageCircleQuestionIcon />,
		},
		{
			title: "Contact info",
			url: "/admin/contact",
			icon: <PhoneIcon />,
		},
		{
			title: "Terms of use",
			url: "/admin/legal/terms",
			icon: <FileTextIcon />,
		},
		{
			title: "Privacy policy",
			url: "/admin/legal/privacy",
			icon: <ShieldCheckIcon />,
		},
	],
	people: [
		{
			title: "Users",
			url: "/admin/students",
			icon: <GroupIcon />,
			tourId: "nav-students",
		},
		{
			title: "Enrollments",
			url: "/admin/enrollments",
			icon: <GraduationCapIcon />,
			tourId: "nav-enrollments",
		},
		{
			title: "Teachers",
			url: "/admin/instructors",
			icon: <GraduationCapIcon />,
			tourId: "nav-instructors",
		},
	],
	administration: [
		{
			title: "Members",
			url: "/admin/users",
			icon: <UsersIcon />,
			tourId: "nav-users",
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
			title: "Passkeys",
			url: "/admin/passkeys",
			icon: <FingerprintIcon />,
		},
		{
			title: "Change password",
			url: "/admin/change-password",
			icon: <KeyRoundIcon />,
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
					title="Learning"
				/>
				<NavSecondary items={data.finance} title="Finance" />
				<NavSecondary items={data.content} title="Content" />
				<NavSecondary items={data.people} title="People" />
				<NavSecondary items={data.administration} title="Administration" />
			</SidebarContent>
			<SidebarFooter>
				<NavUser
					user={user}
					image={user.image}
					loginPath="/admin/login"
					links={data.userLinks}
				/>
			</SidebarFooter>
			<HowItWorksDialog open={tutorialOpen} onOpenChange={setTutorialOpen} />
		</Sidebar>
	);
};

export default AdminSidebar;
