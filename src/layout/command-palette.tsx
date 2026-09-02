import { useNavigate } from "@tanstack/react-router";
import {
	BellIcon,
	GraduationCapIcon,
	LayoutDashboardIcon,
	LibraryIcon,
	PlusIcon,
	RadioIcon,
	SearchIcon,
	SettingsIcon,
	TagIcon,
	UserCircleIcon,
	UsersIcon,
	WalletIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
	CommandShortcut,
} from "#/components/ui/command";
import { Kbd } from "#/components/ui/kbd";

type Entry = {
	label: string;
	to: string;
	icon: React.ReactNode;
	keywords?: string;
};

const INSTRUCTOR_GO: Entry[] = [
	{ label: "Dashboard", to: "/instructor", icon: <LayoutDashboardIcon /> },
	{
		label: "Classes",
		to: "/instructor/classes",
		icon: <RadioIcon />,
		keywords: "live class join attendance session",
	},
	{ label: "Courses", to: "/instructor/courses", icon: <LibraryIcon /> },
	{ label: "Categories", to: "/instructor/categories", icon: <TagIcon /> },
	{
		label: "Students",
		to: "/instructor/students",
		icon: <UsersIcon />,
		keywords: "learners roster",
	},
	{
		label: "Enrollments",
		to: "/instructor/enrollments",
		icon: <GraduationCapIcon />,
	},
	{
		label: "Finance",
		to: "/instructor/finance",
		icon: <WalletIcon />,
		keywords: "earnings payouts revenue",
	},
	{
		label: "Statement",
		to: "/instructor/finance/statement",
		icon: <WalletIcon />,
	},
	{
		label: "Notifications",
		to: "/instructor/notifications",
		icon: <BellIcon />,
	},
	{ label: "Profile", to: "/instructor/profile", icon: <UserCircleIcon /> },
	{ label: "Settings", to: "/instructor/settings", icon: <SettingsIcon /> },
];

const INSTRUCTOR_ACTIONS: Entry[] = [
	{
		label: "Create a course",
		to: "/instructor/courses/create",
		icon: <PlusIcon />,
		keywords: "new add",
	},
];

const ADMIN_GO: Entry[] = [
	{ label: "Dashboard", to: "/admin", icon: <LayoutDashboardIcon /> },
	{ label: "Courses", to: "/admin/courses", icon: <LibraryIcon /> },
	{ label: "Categories", to: "/admin/categories", icon: <TagIcon /> },
	{ label: "Students", to: "/admin/students", icon: <UsersIcon /> },
	{ label: "Teachers", to: "/admin/instructors", icon: <UsersIcon /> },
	{
		label: "Enrollments",
		to: "/admin/enrollments",
		icon: <GraduationCapIcon />,
	},
	{ label: "Transactions", to: "/admin/transactions", icon: <WalletIcon /> },
	{ label: "Finance", to: "/admin/finance", icon: <WalletIcon /> },
	{ label: "Notifications", to: "/admin/notifications", icon: <BellIcon /> },
	{ label: "Settings", to: "/admin/settings", icon: <SettingsIcon /> },
];

export function CommandPalette({
	userRole,
}: {
	userRole: "admin" | "instructor";
}) {
	const [open, setOpen] = useState(false);
	const navigate = useNavigate();

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				setOpen((prev) => !prev);
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, []);

	const destinations = userRole === "admin" ? ADMIN_GO : INSTRUCTOR_GO;
	const actions = userRole === "admin" ? [] : INSTRUCTOR_ACTIONS;

	const go = (to: string) => {
		setOpen(false);
		navigate({ to: to as never });
	};

	return (
		<>
			<Button
				variant="outline"
				size="sm"
				className="hidden h-8 gap-2 text-muted-foreground md:inline-flex"
				onClick={() => setOpen(true)}
			>
				<SearchIcon className="size-3.5" />
				<span className="text-xs">Search</span>
				<Kbd className="ml-2">⌘K</Kbd>
			</Button>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="Search"
				className="md:hidden"
				onClick={() => setOpen(true)}
			>
				<SearchIcon />
			</Button>

			<CommandDialog
				open={open}
				onOpenChange={setOpen}
				title="Search"
				description="Jump to a screen or start a task"
			>
				<CommandInput placeholder="Go to a screen, or start something…" />
				<CommandList>
					<CommandEmpty>Nothing matches that.</CommandEmpty>
					{actions.length > 0 && (
						<>
							<CommandGroup heading="Actions">
								{actions.map((entry) => (
									<CommandItem
										key={entry.to}
										value={`${entry.label} ${entry.keywords ?? ""}`}
										onSelect={() => go(entry.to)}
									>
										{entry.icon}
										{entry.label}
									</CommandItem>
								))}
							</CommandGroup>
							<CommandSeparator />
						</>
					)}
					<CommandGroup heading="Go to">
						{destinations.map((entry) => (
							<CommandItem
								key={entry.to}
								value={`${entry.label} ${entry.keywords ?? ""}`}
								onSelect={() => go(entry.to)}
							>
								{entry.icon}
								{entry.label}
								<CommandShortcut>{entry.to}</CommandShortcut>
							</CommandItem>
						))}
					</CommandGroup>
				</CommandList>
			</CommandDialog>
		</>
	);
}
