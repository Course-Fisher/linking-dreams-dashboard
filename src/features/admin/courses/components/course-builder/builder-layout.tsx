"use client";

import {
	BookOpenIcon,
	CalendarClockIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	CircleCheckIcon,
	CircleIcon,
	FileTextIcon,
	ImageIcon,
	LightbulbIcon,
	ListTodoIcon,
	type LucideIcon,
	MenuIcon,
	SlidersHorizontalIcon,
	TagIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PublishToggleButton } from "#/components/shared/publish-toggle-button";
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
	BasicInfoTab,
	MediaTab,
	MetadataTab,
	PricingTab,
	RequirementsTab,
	WhatYouWillLearnTab,
} from "#/features/admin/courses/components/course-form/tab-forms";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import { CourseAttendanceTab } from "#/features/shared/attendance/components/attendance-tab";
import { cn } from "#/lib/utils";

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
}

type NavItem = { key: string; label: string; icon: LucideIcon };

const NAV_GROUPS = [
	{
		label: "Course Information",
		items: [
			{ key: "basics", label: "Basics", icon: FileTextIcon },
			{
				key: "whatYouWillLearn",
				label: "What You'll Learn",
				icon: LightbulbIcon,
			},
			{ key: "requirements", label: "Requirements", icon: ListTodoIcon },
			{ key: "metadata", label: "Metadata", icon: SlidersHorizontalIcon },
			{ key: "media", label: "Media", icon: ImageIcon },
			{ key: "pricing", label: "Pricing", icon: TagIcon },
		],
	},
	{
		label: "Course Structure",
		items: [
			{ key: "curriculum", label: "Curriculum", icon: BookOpenIcon },
			{ key: "attendance", label: "Live Classes", icon: CalendarClockIcon },
		],
	},
] as const satisfies readonly { label: string; items: readonly NavItem[] }[];

type NavKey = (typeof NAV_GROUPS)[number]["items"][number]["key"];

const ALL_NAV_KEYS: NavKey[] = NAV_GROUPS.flatMap((g) =>
	g.items.map((i) => i.key as NavKey),
);

const COMPLETION_CHECKS: {
	label: string;
	check: (course: ICourse) => boolean;
}[] = [
	{ label: "Title", check: (c) => c.title.length > 0 },
	{ label: "Description", check: (c) => !!c.description },
	{
		label: "Category",
		check: (c) => c.categoryId != null || c.category != null,
	},
	{ label: "Thumbnail", check: (c) => !!c.thumbnail },
	{ label: "Pricing", check: (c) => c.isFree || c.price > 0 },
];

const NAV_LABELS = new Map<string, string>();
for (const group of NAV_GROUPS) {
	for (const item of group.items) NAV_LABELS.set(item.key, item.label);
}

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

function BottomBar({
	activeIndex,
	total,
	onPrev,
	onNext,
	isFirst,
	isLast,
	nextLabel,
}: {
	activeIndex: number;
	total: number;
	onPrev: () => void;
	onNext: () => void;
	isFirst: boolean;
	isLast: boolean;
	nextLabel: string;
}) {
	return (
		<div className="flex shrink-0 items-center justify-between gap-4 rounded-lg border bg-card px-4 py-3">
			<p className="hidden text-xs text-muted-foreground sm:block">
				Step <span className="font-medium tabular-nums">{activeIndex + 1}</span>{" "}
				of {total}
			</p>
			<div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
				<Button
					variant="ghost"
					size="sm"
					disabled={isFirst}
					onClick={onPrev}
					className="gap-1"
				>
					<ChevronLeftIcon className="size-4" />
					Previous
				</Button>
				<Button
					variant="default"
					size="sm"
					disabled={isLast}
					onClick={onNext}
					className="gap-1"
				>
					{nextLabel ? `Next: ${nextLabel}` : "Next"}
					<ChevronRightIcon className="size-4" />
				</Button>
			</div>
		</div>
	);
}

export function CourseBuilderLayout({
	course,
	courseId,
}: CourseBuilderLayoutProps) {
	const [activeNav, setActiveNav] = useState<NavKey>("basics");
	const [mobileNavOpen, setMobileNavOpen] = useState(false);
	const updateMutation = useUpdateCourse();

	const activeIndex = ALL_NAV_KEYS.indexOf(activeNav);

	const completedCount = COMPLETION_CHECKS.filter(({ check }) =>
		check(course),
	).length;
	const totalChecks = COMPLETION_CHECKS.length;
	const completionPercent = Math.round((completedCount / totalChecks) * 100);
	const isComplete = completedCount === totalChecks;

	const goToStep = (key: NavKey) => {
		setActiveNav(key);
		setMobileNavOpen(false);
	};

	const goPrev = () => {
		if (activeIndex > 0) goToStep(ALL_NAV_KEYS[activeIndex - 1]);
	};

	const goNext = () => {
		if (activeIndex < ALL_NAV_KEYS.length - 1)
			goToStep(ALL_NAV_KEYS[activeIndex + 1]);
	};

	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (
				e.target instanceof HTMLInputElement ||
				e.target instanceof HTMLTextAreaElement
			)
				return;
			if (e.altKey && e.key === "ArrowRight") {
				e.preventDefault();
				goNext();
			}
			if (e.altKey && e.key === "ArrowLeft") {
				e.preventDefault();
				goPrev();
			}
		}
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	const isFirst = activeIndex === 0;
	const isLast = activeIndex === ALL_NAV_KEYS.length - 1;
	const nextNavLabel =
		activeIndex < ALL_NAV_KEYS.length - 1
			? NAV_LABELS.get(ALL_NAV_KEYS[activeIndex + 1]) ?? ""
			: "";

	function renderActiveNav() {
		switch (activeNav) {
			case "basics":
				return <BasicInfoTab course={course} />;
			case "whatYouWillLearn":
				return <WhatYouWillLearnTab course={course} />;
			case "requirements":
				return <RequirementsTab course={course} />;
			case "metadata":
				return <MetadataTab course={course} />;
			case "media":
				return <MediaTab course={course} />;
			case "pricing":
				return <PricingTab course={course} />;
			case "curriculum":
				return (
					<CourseSectionTab
						courseId={courseId}
						courseIsFree={course.isFree}
						courseIsPublished={course.isPublished}
					/>
				);
			case "attendance":
				return <CourseAttendanceTab courseId={courseId} />;
			default:
				return null;
		}
	}

	const sidebar = (
		<nav aria-label="Course sections">
			{NAV_GROUPS.map((group, i) => (
				<div
					key={group.label}
					className={cn(
						"flex flex-col gap-1",
						i > 0 && "mt-4 border-t pt-4",
					)}
				>
					<p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/70">
						{group.label}
					</p>
					{group.items.map((item) => (
						<NavButton
							key={item.key}
							item={item}
							active={activeNav === item.key}
							onSelect={(key) => goToStep(key as NavKey)}
						/>
					))}
				</div>
			))}
		</nav>
	);

	return (
		<div className="flex h-full min-h-0 flex-col gap-4">
			{/* ── Header ── */}
			<div className="flex shrink-0 flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex min-w-0 flex-col gap-2">
					<div className="flex items-center gap-2">
						<h1 className="truncate text-lg font-semibold">{course.title}</h1>
						<Badge
							variant={course.isPublished ? "default" : "outline"}
							className="shrink-0"
						>
							{course.isPublished ? "Published" : "Draft"}
						</Badge>
					</div>

					<Popover>
						<PopoverTrigger asChild>
							<button
								type="button"
								className="group flex w-fit items-center gap-2 rounded-md py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
								aria-label={`Setup checklist: ${completedCount} of ${totalChecks} steps complete`}
							>
								<Progress
									value={completionPercent}
									className="w-40 max-w-[50vw]"
								/>
								<span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground transition-colors group-hover:text-foreground">
									{isComplete
										? "Ready to publish"
										: `${completionPercent}% complete`}
								</span>
							</button>
						</PopoverTrigger>
						<PopoverContent align="start" className="w-64">
							<PopoverHeader>
								<PopoverTitle>Setup checklist</PopoverTitle>
								<PopoverDescription>
									{isComplete
										? "All set — this course is ready to publish."
										: `${completedCount} of ${totalChecks} steps complete`}
								</PopoverDescription>
							</PopoverHeader>
							<ul className="mt-1 flex flex-col gap-1.5">
								{COMPLETION_CHECKS.map(({ label, check }) => {
									const done = check(course);
									return (
										<li key={label} className="flex items-center gap-2 text-sm">
											{done ? (
												<CircleCheckIcon className="size-4 shrink-0 text-primary" />
											) : (
												<CircleIcon className="size-4 shrink-0 text-muted-foreground/40" />
											)}
											<span
												className={
													done ? "text-foreground" : "text-muted-foreground"
												}
											>
												{label}
											</span>
										</li>
									);
								})}
							</ul>
						</PopoverContent>
					</Popover>
				</div>

				<div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
					{/* Mobile nav trigger */}
					<Drawer open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
						<DrawerTrigger asChild>
							<Button
								variant="outline"
								size="sm"
								className="gap-2 lg:hidden"
							>
								<MenuIcon className="size-4" />
								{NAV_LABELS.get(activeNav) ?? "Navigate"}
							</Button>
						</DrawerTrigger>
						<DrawerContent className="p-4">
							<DrawerHeader className="pb-2">
								<DrawerTitle className="text-left text-sm">
									Course sections
								</DrawerTitle>
								<DrawerDescription className="text-left text-xs">
									Select a section to edit
								</DrawerDescription>
							</DrawerHeader>
							<div className="max-h-80 overflow-y-auto px-1">{sidebar}</div>
						</DrawerContent>
					</Drawer>

					<PublishToggleButton
						isPublished={course.isPublished}
						isPending={updateMutation.isPending}
						disabled={updateMutation.isPending}
						onClick={() =>
							updateMutation.mutate({
								id: courseId,
								data: { isPublished: !course.isPublished },
							})
						}
						className="w-full shrink-0 sm:w-auto"
					/>
				</div>
			</div>

			{/* ── Body ── */}
			<div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:gap-6">
				{/* Desktop sidebar */}
				<div className="hidden w-56 shrink-0 lg:block">
					<ScrollArea className="h-full pr-2">{sidebar}</ScrollArea>
				</div>

				{/* Content */}
				<div className="flex min-h-0 flex-1 flex-col gap-4">
					<ScrollArea className="flex-1">
						<div className="pr-4">{renderActiveNav()}</div>
					</ScrollArea>

					{/* Bottom navigation bar */}
					<BottomBar
						activeIndex={activeIndex}
						total={ALL_NAV_KEYS.length}
						onPrev={goPrev}
						onNext={goNext}
						isFirst={isFirst}
						isLast={isLast}
						nextLabel={nextNavLabel}
					/>
				</div>
			</div>
		</div>
	);
}
