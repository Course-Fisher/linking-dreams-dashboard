import {
	BellIcon,
	BookOpenIcon,
	CalendarDaysIcon,
	FingerprintIcon,
	GalleryHorizontalIcon,
	GraduationCapIcon,
	GroupIcon,
	KeyRoundIcon,
	LayoutDashboardIcon,
	LayoutListIcon,
	LibraryIcon,
	MegaphoneIcon,
	MessagesSquareIcon,
	PresentationIcon,
	ReceiptTextIcon,
	RotateCcwIcon,
	ScrollTextIcon,
	SettingsIcon,
	ShieldCheckIcon,
	TagIcon,
	TicketPercentIcon,
	UserCircleIcon,
	UsersRoundIcon,
	WalletIcon,
} from "lucide-react";
import type * as React from "react";
import type { MessageKey } from "#/lib/i18n";

const CRUD = ["create", "read", "update", "delete"] as const;
const READ_WRITE = ["read", "update"] as const;

export type MenuGroup =
	| "overview"
	| "catalog"
	| "instructors"
	| "students"
	| "finance"
	| "marketing"
	| "communication"
	| "administration"
	| "user";

export type MenuModule = {
	resource?: string;
	titleKey?: MessageKey;
	url?: string;
	icon?: React.ReactNode;
	group?: MenuGroup;
	actions?: readonly string[];
	navAction?: string;
	scoped?: boolean;
	tourId?: string;
};

export const MENUS: readonly MenuModule[] = [
	{
		resource: "dashboard",
		titleKey: "nav.dashboard",
		url: "/admin",
		icon: <LayoutDashboardIcon />,
		group: "overview",
		actions: READ_WRITE,
		tourId: "nav-dashboard",
	},

	{
		resource: "courses",
		titleKey: "nav.courses",
		url: "/admin/courses",
		icon: <LibraryIcon />,
		group: "catalog",
		actions: CRUD,
		scoped: true,
		tourId: "nav-courses",
	},
	{
		resource: "categories",
		titleKey: "nav.categories",
		url: "/admin/categories",
		icon: <TagIcon />,
		group: "catalog",
		actions: CRUD,
		tourId: "nav-categories",
	},
	{
		resource: "advertisements",
		titleKey: "nav.advertisements",
		url: "/admin/advertisements",
		icon: <MegaphoneIcon />,
		group: "marketing",
		actions: CRUD,
	},
	{
		resource: "courses",
		titleKey: "nav.showcase",
		url: "/admin/showcase",
		icon: <LayoutListIcon />,
		group: "marketing",
		actions: ["read", "update"],
	},
	{
		resource: "banners",
		titleKey: "nav.banners",
		url: "/admin/banners",
		icon: <GalleryHorizontalIcon />,
		group: "marketing",
		actions: CRUD,
	},

	{
		resource: "transactions",
		titleKey: "nav.transactions",
		url: "/admin/transactions",
		icon: <ReceiptTextIcon />,
		group: "finance",
		actions: CRUD,
	},
	{
		resource: "coupons",
		titleKey: "nav.coupons",
		url: "/admin/coupons",
		icon: <TicketPercentIcon />,
		group: "finance",
		actions: CRUD,
	},
	{
		resource: "refunds",
		titleKey: "nav.refunds",
		url: "/admin/refunds",
		icon: <RotateCcwIcon />,
		group: "finance",
		actions: READ_WRITE,
	},

	{
		resource: "students",
		titleKey: "nav.users",
		url: "/admin/students",
		icon: <GroupIcon />,
		group: "students",
		actions: CRUD,
		tourId: "nav-students",
	},
	{
		resource: "enrollments",
		titleKey: "nav.enrollments",
		url: "/admin/enrollments",
		icon: <GraduationCapIcon />,
		group: "students",
		actions: CRUD,
		scoped: true,
		tourId: "nav-enrollments",
	},
	{
		resource: "instructors",
		titleKey: "nav.instructors",
		url: "/admin/instructors",
		icon: <PresentationIcon />,
		group: "instructors",
		actions: CRUD,
		tourId: "nav-instructors",
	},
	{
		resource: "finance",
		titleKey: "nav.balances",
		url: "/admin/finance",
		icon: <WalletIcon />,
		group: "instructors",
		actions: READ_WRITE,
		tourId: "nav-finance",
	},
	{
		resource: "finance_daybook",
		titleKey: "nav.daybook",
		url: "/admin/finance/daybook",
		icon: <CalendarDaysIcon />,
		group: "instructors",
		actions: READ_WRITE,
	},
	{
		resource: "finance_ledger",
		titleKey: "nav.ledger",
		url: "/admin/finance/ledger",
		icon: <BookOpenIcon />,
		group: "instructors",
		actions: READ_WRITE,
	},
	{
		resource: "finance",
		titleKey: "nav.studentTransactions",
		url: "/admin/finance/earnings",
		icon: <ReceiptTextIcon />,
		group: "instructors",
	},
	{
		resource: "finance",
		titleKey: "nav.balanceHistory",
		url: "/admin/finance/balance-history",
		icon: <ScrollTextIcon />,
		group: "instructors",
	},
	{
		resource: "module_offers",
		titleKey: "nav.offerResponses",
		url: "/admin/offer-responses",
		icon: <MegaphoneIcon />,
		group: "marketing",
	},

	{
		titleKey: "nav.chats",
		url: "/admin/chats",
		icon: <MessagesSquareIcon />,
		group: "communication",
	},
	{
		resource: "notifications",
		titleKey: "nav.notifications",
		url: "/admin/notifications",
		icon: <BellIcon />,
		group: "communication",
		actions: CRUD,
		navAction: "create",
	},
	{
		resource: "organization",
		titleKey: "nav.team",
		url: "/admin/users",
		icon: <UsersRoundIcon />,
		group: "administration",
		actions: ["read", "manage", "manage_account"],
		navAction: "manage",
	},
	{
		resource: "organization",
		titleKey: "nav.roles",
		url: "/admin/roles",
		icon: <ShieldCheckIcon />,
		group: "administration",
		actions: ["read", "manage", "manage_account"],
		navAction: "manage",
	},
	{
		resource: "activity",
		titleKey: "nav.activity",
		url: "/admin/activity",
		icon: <ScrollTextIcon />,
		group: "administration",
		actions: ["read"],
	},

	{
		titleKey: "nav.profile",
		url: "/admin/profile",
		icon: <UserCircleIcon />,
		group: "user",
	},
	{
		titleKey: "nav.passkeys",
		url: "/admin/passkeys",
		icon: <FingerprintIcon />,
		group: "user",
	},
	{
		titleKey: "nav.changePassword",
		url: "/admin/change-password",
		icon: <KeyRoundIcon />,
		group: "user",
	},
	{
		resource: "settings",
		titleKey: "nav.settings",
		url: "/admin/settings",
		icon: <SettingsIcon />,
		group: "user",
		actions: READ_WRITE,
	},

	{ resource: "faqs", actions: CRUD },
	{ resource: "announcements", actions: CRUD },
	{ resource: "reviews", actions: CRUD },
	{ resource: "organization", actions: ["read", "manage", "manage_account"] },
	{ resource: "ac", actions: CRUD },
];

const ACTION_ORDER = [
	"create",
	"read",
	"update",
	"delete",
	"manage",
	"manage_account",
] as const;

export function actionsFor(
	resource: string,
	resourceActions?: Record<string, readonly string[]>,
): readonly string[] {
	return (
		resourceActions?.[resource] ??
		MENUS.find((menu) => menu.resource === resource)?.actions ??
		CRUD
	);
}

export function actionColumns(
	resources: readonly string[],
	resourceActions?: Record<string, readonly string[]>,
): string[] {
	const used = new Set(
		resources.flatMap((resource) => actionsFor(resource, resourceActions)),
	);
	return ACTION_ORDER.filter((action) => used.has(action));
}

export const MENU_GROUPS: {
	group: MenuGroup | "other";
	titleKey: MessageKey;
}[] = [
	{ group: "overview", titleKey: "nav.group.overview" },
	{ group: "catalog", titleKey: "nav.group.catalog" },
	{ group: "instructors", titleKey: "nav.group.instructors" },
	{ group: "students", titleKey: "nav.group.students" },
	{ group: "finance", titleKey: "nav.group.finance" },
	{ group: "marketing", titleKey: "nav.group.marketing" },
	{ group: "communication", titleKey: "nav.group.communication" },
	{ group: "administration", titleKey: "nav.group.administration" },
	{ group: "user", titleKey: "nav.group.account" },
	{ group: "other", titleKey: "nav.group.other" },
];

export function groupForResource(resource: string): MenuGroup | "other" {
	return MENUS.find((menu) => menu.resource === resource)?.group ?? "other";
}

export type NavigableMenu = MenuModule & {
	url: string;
	titleKey: MessageKey;
	icon: React.ReactNode;
};

export function menusForGroup(group: MenuGroup): NavigableMenu[] {
	return MENUS.filter(
		(menu): menu is NavigableMenu =>
			menu.group === group && !!menu.url && !!menu.titleKey && !!menu.icon,
	);
}

export function menuForPath(pathname: string): MenuModule | undefined {
	if (pathname === "/admin" || pathname === "/admin/") {
		return MENUS.find((menu) => menu.url === "/admin");
	}
	let match: MenuModule | undefined;
	for (const menu of MENUS) {
		if (!menu.url || menu.url === "/admin") continue;
		if (pathname !== menu.url && !pathname.startsWith(`${menu.url}/`)) continue;
		if (!match || menu.url.length > (match.url?.length ?? 0)) match = menu;
	}
	return match;
}
