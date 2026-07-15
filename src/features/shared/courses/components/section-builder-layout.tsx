"use client";

import {
	ClipboardListIcon,
	type LucideIcon,
	MegaphoneIcon,
	MenuIcon,
	PaperclipIcon,
	PlayIcon,
	UsersIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import {
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "#/components/ui/drawer";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/components/ui/popover";
import { Progress } from "#/components/ui/progress";
import { ScrollArea } from "#/components/ui/scroll-area";
import { cn } from "#/lib/utils";

type NavItem = { key: string; label: string; icon: LucideIcon };

export const SECTION_BUILDER_TABS = ["lessons"] as const;

export type SectionNavKey = (typeof SECTION_BUILDER_TABS)[number];
export const DEFAULT_SECTION_BUILDER_TAB: SectionNavKey = "lessons";

export const SECTION_NAV_ITEMS = [
	{ key: "lessons", label: "Lessons", icon: PlayIcon },
] as const satisfies readonly NavItem[] as readonly {
	key: SectionNavKey;
	label: string;
	icon: LucideIcon;
}[];

export const LESSON_BUILDER_TABS = [
	"resources",
	"assignments",
	"announcements",
	"students",
] as const;

export type LessonNavKey = (typeof LESSON_BUILDER_TABS)[number];
export const DEFAULT_LESSON_BUILDER_TAB: LessonNavKey = "resources";

export const LESSON_NAV_ITEMS = [
	{ key: "resources", label: "Resources", icon: PaperclipIcon },
	{ key: "assignments", label: "Assignments", icon: ClipboardListIcon },
	{ key: "announcements", label: "Announcements", icon: MegaphoneIcon },
	{ key: "students", label: "Students", icon: UsersIcon },
] as const satisfies readonly NavItem[] as readonly {
	key: LessonNavKey;
	label: string;
	icon: LucideIcon;
}[];

function NavButton({
	item,
	active,
	onSelect,
}: {
	item: NavItem;
	active: boolean;
	onSelect: (key: string) => void;
}) {
	const Icon = item.icon;
	return (
		<button
			type="button"
			onClick={() => onSelect(item.key)}
			aria-current={active ? "page" : undefined}
			className={cn(
				"flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
				active
					? "bg-primary font-medium text-primary-foreground shadow-sm"
					: "text-muted-foreground hover:bg-muted hover:text-foreground",
			)}
		>
			<Icon className="size-4 shrink-0" />
			<span className="truncate">{item.label}</span>
		</button>
	);
}

interface SectionBuilderLayoutProps<K extends string> {
	title: string;
	isPublished: boolean;
	activeNav: K;
	onNavChange: (key: K) => void;
	checks: { key: string; label: string; done: boolean }[];
	renderContent: (key: K) => ReactNode;
	navItems?: readonly { key: K; label: string; icon: LucideIcon }[];
	variant?: "card" | "plain";
}

export function SectionBuilderLayout<K extends string>({
	title,
	isPublished,
	activeNav,
	onNavChange,
	checks,
	renderContent,
	navItems = SECTION_NAV_ITEMS as unknown as readonly {
		key: K;
		label: string;
		icon: LucideIcon;
	}[],
	variant = "card",
}: SectionBuilderLayoutProps<K>) {
	const [mobileNavOpen, setMobileNavOpen] = useState(false);
	const navLabels = new Map(navItems.map((item) => [item.key, item.label]));

	const completedCount = checks.filter((c) => c.done).length;
	const completionPercent = Math.round((completedCount / checks.length) * 100);
	const isComplete = completedCount === checks.length;

	const goToStep = (key: K) => {
		onNavChange(key);
		setMobileNavOpen(false);
	};

	const sidebar = (
		<nav aria-label="Section content" className="flex flex-col gap-1">
			{navItems.map((item) => (
				<NavButton
					key={item.key}
					item={item}
					active={activeNav === item.key}
					onSelect={(key) => goToStep(key as K)}
				/>
			))}
		</nav>
	);

	const Shell = variant === "card" ? Card : "div";

	return (
		<Shell
			className={cn(
				"flex h-full min-h-0 flex-1 flex-col overflow-hidden",
				variant === "card"
					? "gap-0 py-0"
					: "rounded-lg border bg-card text-xs/relaxed text-card-foreground",
			)}
		>
			<div className="flex shrink-0 flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex min-w-0 flex-col gap-2">
					<div className="flex items-center gap-2">
						<h1
							className={cn(
								"truncate font-bold",
								variant === "card" ? "text-lg" : "text-2xl tracking-tight",
							)}
						>
							{title}
						</h1>
						<Badge
							variant={isPublished ? "default" : "outline"}
							className="shrink-0"
						>
							{isPublished ? "Published" : "Draft"}
						</Badge>
					</div>

					<Popover>
						<PopoverTrigger asChild>
							<button
								type="button"
								className="group flex w-fit items-center gap-2 rounded-md py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
								aria-label={`Section checklist: ${completedCount} of ${checks.length} steps complete`}
							>
								<Progress
									value={completionPercent}
									className="w-40 max-w-[50vw]"
								/>
								<span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground transition-colors group-hover:text-foreground">
									{isComplete ? "All set" : `${completionPercent}% complete`}
								</span>
							</button>
						</PopoverTrigger>
						<PopoverContent align="start" className="w-64">
							<PopoverHeader>
								<PopoverTitle>Section checklist</PopoverTitle>
								<PopoverDescription>
									{isComplete
										? "This section has content in every area."
										: `${completedCount} of ${checks.length} areas have content`}
								</PopoverDescription>
							</PopoverHeader>
							<ul className="mt-1 flex flex-col gap-0.5">
								{checks.map(({ key, label, done }) => (
									<li key={key}>
										<button
											type="button"
											onClick={() => goToStep(key as K)}
											className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted"
										>
											<span
												className={cn(
													"size-2 shrink-0 rounded-full",
													done ? "bg-primary" : "bg-muted-foreground/40",
												)}
												aria-hidden
											/>
											<span
												className={
													done ? "text-foreground" : "text-muted-foreground"
												}
											>
												{label}
											</span>
										</button>
									</li>
								))}
							</ul>
						</PopoverContent>
					</Popover>
				</div>

				<Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
					<DrawerTrigger asChild>
						<Button variant="outline" size="sm" className="gap-2 lg:hidden">
							<MenuIcon className="size-4" />
							{navLabels.get(activeNav) ?? "Navigate"}
						</Button>
					</DrawerTrigger>
					<DrawerContent className="p-4">
						<DrawerHeader className="pb-2">
							<DrawerTitle className="text-left text-sm">
								Section content
							</DrawerTitle>
							<DrawerDescription className="text-left text-xs">
								Select an area to edit
							</DrawerDescription>
						</DrawerHeader>
						<div className="max-h-80 overflow-y-auto px-1">{sidebar}</div>
					</DrawerContent>
				</Drawer>
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-6">
				<div className="hidden w-56 shrink-0 lg:block">
					<ScrollArea className="h-full pr-2">{sidebar}</ScrollArea>
				</div>

				<div className="flex min-h-0 flex-1 flex-col">
					{renderContent(activeNav)}
				</div>
			</div>
		</Shell>
	);
}
