"use client";

import { Link } from "@tanstack/react-router";
import {
	BellIcon,
	BookOpenIcon,
	CalendarDaysIcon,
	CircleHelpIcon,
	FingerprintIcon,
	GraduationCapIcon,
	GroupIcon,
	KeyRoundIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	MegaphoneIcon,
	ReceiptTextIcon,
	ScrollTextIcon,
	SettingsIcon,
	TagIcon,
	TicketPercentIcon,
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
			url: "/admin",
			icon: <LayoutDashboardIcon />,
			tourId: "nav-dashboard",
		},
	],
	learning: [
		{
			titleKey: "nav.courses",
			url: "/admin/courses",
			icon: <LibraryIcon />,
			tourId: "nav-courses",
		},
		{
			titleKey: "nav.categories",
			url: "/admin/categories",
			icon: <TagIcon />,
			tourId: "nav-categories",
		},
		{
			titleKey: "nav.advertisements",
			url: "/admin/advertisements",
			icon: <MegaphoneIcon />,
		},
	],
	finance: [
		{
			titleKey: "nav.balances",
			url: "/admin/finance",
			icon: <WalletIcon />,
			tourId: "nav-finance",
		},
		{
			titleKey: "nav.daybook",
			url: "/admin/finance/daybook",
			icon: <CalendarDaysIcon />,
		},
		{
			titleKey: "nav.ledger",
			url: "/admin/finance/ledger",
			icon: <BookOpenIcon />,
		},
		{
			titleKey: "nav.transactions",
			url: "/admin/transactions",
			icon: <ReceiptTextIcon />,
		},
		{
			titleKey: "nav.coupons",
			url: "/admin/coupons",
			icon: <TicketPercentIcon />,
		},
	],
	people: [
		{
			titleKey: "nav.users",
			url: "/admin/students",
			icon: <GroupIcon />,
			tourId: "nav-students",
		},
		{
			titleKey: "nav.enrollments",
			url: "/admin/enrollments",
			icon: <GraduationCapIcon />,
			tourId: "nav-enrollments",
		},
		{
			titleKey: "nav.instructors",
			url: "/admin/instructors",
			icon: <GraduationCapIcon />,
			tourId: "nav-instructors",
		},
	],
	administration: [
		{
			titleKey: "nav.notifications",
			url: "/admin/notifications",
			icon: <BellIcon />,
		},
		{
			titleKey: "nav.activity",
			url: "/admin/activity",
			icon: <ScrollTextIcon />,
		},
	],
	userLinks: [
		{
			titleKey: "nav.profile",
			url: "/admin/profile",
			icon: <UserCircleIcon />,
		},
		{
			titleKey: "nav.passkeys",
			url: "/admin/passkeys",
			icon: <FingerprintIcon />,
		},
		{
			titleKey: "nav.changePassword",
			url: "/admin/change-password",
			icon: <KeyRoundIcon />,
		},
		{
			titleKey: "nav.settings",
			url: "/admin/settings",
			icon: <SettingsIcon />,
		},
	],
} satisfies Record<string, SidebarLink[]>;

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
				<NavSecondary items={data.overview} titleKey="nav.group.overview" />
				<NavSecondary
					items={[
						...data.learning,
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
					titleKey="nav.group.learning"
				/>
				<NavSecondary items={data.finance} titleKey="nav.group.finance" />
				<NavSecondary items={data.people} titleKey="nav.group.people" />
				<NavSecondary
					items={data.administration}
					titleKey="nav.group.administration"
				/>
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
