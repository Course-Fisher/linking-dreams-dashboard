import { useNavigate } from "@tanstack/react-router";
import { PlusIcon, SearchIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
import { INSTRUCTOR_NAV } from "#/features/instructor/layout/nav-items";
import {
	MENU_GROUPS,
	type MenuGroup,
	menusForGroup,
} from "#/features/shared/organization/menus";
import { usePermissions } from "#/features/shared/organization/use-permission";
import { type MessageKey, useTranslation } from "#/lib/i18n";

type Entry = {
	titleKey: MessageKey;
	url: string;
	icon: React.ReactNode;
	keywords?: string;
	resource?: string;
	navAction?: string;
	shortcut?: string;
};

type Group = { titleKey: MessageKey; items: Entry[] };

const INSTRUCTOR_ACTIONS: Entry[] = [
	{
		titleKey: "nav.createCourse",
		url: "/instructor/courses/create",
		icon: <PlusIcon />,
		keywords: "new add course",
	},
];

function adminGroups(): Group[] {
	return MENU_GROUPS.filter((group) => group.group !== "other")
		.map(({ group, titleKey }) => ({
			titleKey,
			items: menusForGroup(group as MenuGroup).map((menu) => ({
				titleKey: menu.titleKey,
				url: menu.url,
				icon: menu.icon,
				resource: menu.resource,
				navAction: menu.navAction,
			})),
		}))
		.filter((group) => group.items.length > 0);
}

export function CommandPalette({
	userRole,
}: {
	userRole: "admin" | "instructor";
}) {
	const [open, setOpen] = useState(false);
	const navigate = useNavigate();
	const { t } = useTranslation();
	const { can } = usePermissions();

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

	const groups = useMemo<Group[]>(() => {
		const source: Group[] =
			userRole === "admin"
				? adminGroups()
				: INSTRUCTOR_NAV.map((group) => ({
						titleKey: group.titleKey,
						items: group.items.map((item) => ({
							titleKey: item.titleKey,
							url: item.url,
							icon: item.icon,
							keywords: item.keywords,
						})),
					}));

		return source
			.map((group) => ({
				...group,
				items: group.items.filter(
					(item) =>
						!item.resource || can(item.resource, item.navAction ?? "read"),
				),
			}))
			.filter((group) => group.items.length > 0);
	}, [userRole, can]);

	const actions = userRole === "admin" ? [] : INSTRUCTOR_ACTIONS;

	const go = (url: string) => {
		setOpen(false);
		navigate({ to: url as never });
	};

	const renderItem = (entry: Entry) => {
		const label = t(entry.titleKey);
		return (
			<CommandItem
				key={entry.url}
				value={`${label} ${entry.keywords ?? ""}`}
				onSelect={() => go(entry.url)}
			>
				{entry.icon}
				<span>{label}</span>
				{entry.shortcut && <CommandShortcut>{entry.shortcut}</CommandShortcut>}
			</CommandItem>
		);
	};

	return (
		<>
			<Button
				variant="outline"
				size="sm"
				className="hidden h-8 w-56 justify-start gap-2 px-2.5 text-muted-foreground md:inline-flex"
				onClick={() => setOpen(true)}
			>
				<SearchIcon className="size-3.5" />
				<span className="text-xs">{t("common.search")}</span>
				<Kbd className="ml-auto">⌘K</Kbd>
			</Button>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={t("common.search")}
				className="md:hidden"
				onClick={() => setOpen(true)}
			>
				<SearchIcon />
			</Button>

			<CommandDialog
				open={open}
				onOpenChange={setOpen}
				title={t("common.search")}
				description="Jump to a screen or start a task"
			>
				<CommandInput placeholder="Go to a screen, or start something…" />
				<CommandList>
					<CommandEmpty>Nothing matches that.</CommandEmpty>

					{actions.length > 0 && (
						<>
							<CommandGroup heading="Actions">
								{actions.map(renderItem)}
							</CommandGroup>
							<CommandSeparator />
						</>
					)}

					{groups.map((group, index) => (
						<div key={group.titleKey}>
							{index > 0 && <CommandSeparator />}
							<CommandGroup heading={t(group.titleKey)}>
								{group.items.map(renderItem)}
							</CommandGroup>
						</div>
					))}
				</CommandList>
			</CommandDialog>
		</>
	);
}
