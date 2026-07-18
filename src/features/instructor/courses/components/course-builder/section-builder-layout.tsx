"use client";

import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import {
	ClipboardListIcon,
	type LucideIcon,
	MegaphoneIcon,
	MenuIcon,
	PaperclipIcon,
	PlayIcon,
	UsersIcon,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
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
import {
	getSectionAnnouncementsOptions,
	getSectionResourcesOptions,
} from "#/features/instructor/courses/queries";
import type { ISection } from "#/features/instructor/courses/types";
import { CourseAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
import { CourseAssignmentsTab } from "#/features/instructor/courses/views/tabs/assignments";
import { CourseResourcesTab } from "#/features/instructor/courses/views/tabs/resources";
import { SectionStudentsPanel } from "#/features/shared/sections/components/section-students-panel";
import { cn } from "#/lib/utils";
import { SectionLessonsPanel } from "../section-lessons-panel";
import { DEFAULT_SECTION_BUILDER_TAB } from "./section-builder-tabs";

const routeApi = getRouteApi(
	"/_protected/instructor/courses/$courseId/sections/$sectionId",
);

interface SectionBuilderLayoutProps {
	section: ISection;
	courseId: string;
}

type NavItem = { key: string; label: string; icon: LucideIcon };

const NAV_ITEMS = [
	{ key: "lessons", label: "Lessons", icon: PlayIcon },
	{ key: "assignments", label: "Assignments", icon: ClipboardListIcon },
	{ key: "resources", label: "Resources", icon: PaperclipIcon },
	{ key: "announcements", label: "Announcements", icon: MegaphoneIcon },
	{ key: "students", label: "Students", icon: UsersIcon },
] as const satisfies readonly NavItem[];

type NavKey = (typeof NAV_ITEMS)[number]["key"];

const NAV_LABELS = new Map(NAV_ITEMS.map((item) => [item.key, item.label]));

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
				"flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
				active
					? "bg-primary font-medium text-primary-foreground"
					: "text-muted-foreground hover:bg-muted hover:text-foreground",
			)}
		>
			<Icon className="size-4 shrink-0" />
			<span className="truncate">{item.label}</span>
		</button>
	);
}

export function SectionBuilderLayout({
	section,
	courseId,
}: SectionBuilderLayoutProps) {
	// Active tab is URL state (`?tab=…`) so a reload or shared link lands on the
	// same content area. `catch(undefined)` in the route schema means an absent
	// or unknown value falls back to the default tab.
	const { tab } = routeApi.useSearch();
	const navigate = routeApi.useNavigate();
	const activeNav: NavKey = (tab as NavKey) ?? DEFAULT_SECTION_BUILDER_TAB;

	const setActiveNav = (key: NavKey) => {
		// `replace` keeps tab switches out of history so Back returns to the
		// curriculum rather than cycling through previously-viewed tabs.
		navigate({ search: (prev) => ({ ...prev, tab: key }), replace: true });
	};

	const [mobileNavOpen, setMobileNavOpen] = useState(false);

	const resourcesQuery = useQuery(
		getSectionResourcesOptions(section.id, { limit: 1 }),
	);
	const assignmentsQuery = useQuery(
		getSectionResourcesOptions(section.id, { limit: 1, type: "assignment" }),
	);
	const announcementsQuery = useQuery(
		getSectionAnnouncementsOptions(section.id, { limit: 1 }),
	);

	const checks = [
		{ key: "lessons", label: "Lessons", done: (section.lessonsCount ?? 0) > 0 },
		{
			key: "assignments",
			label: "Assignments",
			done: (assignmentsQuery.data?.data.length ?? 0) > 0,
		},
		{
			key: "resources",
			label: "Resources",
			done: (resourcesQuery.data?.data.length ?? 0) > 0,
		},
		{
			key: "announcements",
			label: "Announcements",
			done: (announcementsQuery.data?.data.length ?? 0) > 0,
		},
	] as const;
	const completedCount = checks.filter((c) => c.done).length;
	const completionPercent = Math.round((completedCount / checks.length) * 100);
	const isComplete = completedCount === checks.length;

	function renderActiveNav() {
		switch (activeNav) {
			case "lessons":
				return <SectionLessonsPanel sectionId={section.id} />;
			case "assignments":
				return (
					<CourseAssignmentsTab courseId={courseId} sectionId={section.id} />
				);
			case "resources":
				return (
					<CourseResourcesTab courseId={courseId} sectionId={section.id} />
				);
			case "announcements":
				return (
					<CourseAnnouncementsTab courseId={courseId} sectionId={section.id} />
				);
			case "students":
				return (
					<SectionStudentsPanel courseId={courseId} sectionId={section.id} />
				);
			default:
				return null;
		}
	}

	const sidebar = (
		<nav aria-label="Section content" className="flex flex-col gap-1">
			{NAV_ITEMS.map((item) => (
				<NavButton
					key={item.key}
					item={item}
					active={activeNav === item.key}
					onSelect={(key) => {
						setActiveNav(key as NavKey);
						setMobileNavOpen(false);
					}}
				/>
			))}
		</nav>
	);

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-lg border bg-card text-xs/relaxed text-card-foreground">
			{/* ── Header ── */}
			<div className="flex shrink-0 flex-col gap-4 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex min-w-0 flex-col gap-2">
					<div className="flex items-center gap-2">
						<h1 className="truncate text-2xl font-bold tracking-tight">
							{section.title}
						</h1>
						<Badge
							variant={section.isPublished ? "default" : "outline"}
							className="shrink-0"
						>
							{section.isPublished ? "Published" : "Draft"}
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
											onClick={() => setActiveNav(key)}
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

				{/* Mobile nav trigger */}
				<Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
					<DrawerTrigger asChild>
						<Button variant="outline" size="sm" className="gap-2 lg:hidden">
							<MenuIcon className="size-4" />
							{NAV_LABELS.get(activeNav) ?? "Navigate"}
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

			{/* ── Body ── */}
			<div className="flex min-h-0 flex-1 flex-col gap-4 p-4 lg:flex-row lg:gap-6">
				{/* Desktop sidebar */}
				<div className="hidden w-56 shrink-0 lg:block">
					<ScrollArea className="h-full pr-2">{sidebar}</ScrollArea>
				</div>

				{/* Content — the active tab's own card fills this column and scrolls
				    its body internally, so there is no outer scroll wrapping it. */}
				<div className="flex min-h-0 flex-1 flex-col">{renderActiveNav()}</div>
			</div>
		</div>
	);
}
