import {
	BellIcon,
	BookOpenIcon,
	GraduationCapIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	MegaphoneIcon,
	MessagesSquareIcon,
	RadioIcon,
	ReceiptTextIcon,
	ScrollTextIcon,
	TagIcon,
	UsersIcon,
	WalletIcon,
} from "lucide-react";
import type * as React from "react";
import type { MessageKey } from "#/lib/i18n";

export type SidebarLink = {
	titleKey: MessageKey;
	url: string;
	icon: React.ReactNode;
	tourId?: string;
	badgeResource?: string;
	keywords?: string;
};

export type SidebarGroupDef = {
	titleKey: MessageKey;
	items: SidebarLink[];
};

export const INSTRUCTOR_NAV: SidebarGroupDef[] = [
	{
		titleKey: "nav.group.today",
		items: [
			{
				titleKey: "nav.dashboard",
				url: "/instructor",
				icon: <LayoutDashboardIcon />,
				tourId: "nav-dashboard",
				keywords: "home overview",
			},
			{
				titleKey: "nav.classes",
				url: "/instructor/classes",
				icon: <RadioIcon />,
				tourId: "nav-classes",
				badgeResource: "courses",
				keywords: "live join attendance session meeting",
			},
		],
	},
	{
		titleKey: "nav.group.catalog",
		items: [
			{
				titleKey: "nav.courses",
				url: "/instructor/courses",
				icon: <LibraryIcon />,
				tourId: "nav-courses",
				badgeResource: "courses",
				keywords: "lessons sections curriculum",
			},
			{
				titleKey: "nav.categories",
				url: "/instructor/categories",
				icon: <TagIcon />,
				tourId: "nav-categories",
			},
		],
	},
	{
		titleKey: "nav.group.students",
		items: [
			{
				titleKey: "nav.students",
				url: "/instructor/students",
				icon: <UsersIcon />,
				tourId: "nav-students",
				badgeResource: "students",
				keywords: "learners roster",
			},
			{
				titleKey: "nav.enrollments",
				url: "/instructor/enrollments",
				icon: <GraduationCapIcon />,
				tourId: "nav-enrollments",
				badgeResource: "enrollments",
			},
			{
				titleKey: "nav.offerResponses",
				url: "/instructor/offer-responses",
				icon: <MegaphoneIcon />,
				keywords: "offers accepted",
			},
		],
	},
	{
		titleKey: "nav.group.finance",
		items: [
			{
				titleKey: "nav.finance",
				url: "/instructor/finance",
				icon: <WalletIcon />,
				tourId: "nav-finance",
				badgeResource: "finance",
				keywords: "earnings payouts revenue balance",
			},
			{
				titleKey: "nav.statement",
				url: "/instructor/finance/statement",
				icon: <BookOpenIcon />,
				keywords: "daybook entries",
			},
			{
				titleKey: "nav.studentTransactions",
				url: "/instructor/finance/earnings",
				icon: <ReceiptTextIcon />,
				keywords: "earnings payments commission",
			},
			{
				titleKey: "nav.balanceHistory",
				url: "/instructor/finance/balance-history",
				icon: <ScrollTextIcon />,
				keywords: "payouts released balance",
			},
		],
	},
	{
		titleKey: "nav.group.communication",
		items: [
			{
				titleKey: "nav.chats",
				url: "/instructor/chats",
				icon: <MessagesSquareIcon />,
				keywords: "messages room class",
			},
			{
				titleKey: "nav.notifications",
				url: "/instructor/notifications",
				icon: <BellIcon />,
				keywords: "announcements alerts",
			},
		],
	},
];
