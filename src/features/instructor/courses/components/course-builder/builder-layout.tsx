"use client";

import {
	BookOpenIcon,
	CalendarClockIcon,
	ChevronRightIcon,
	CircleCheckIcon,
	CircleIcon,
	FileTextIcon,
	ImageIcon,
	LightbulbIcon,
	ListTodoIcon,
	type LucideIcon,
	SlidersHorizontalIcon,
	TagIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "#/components/ui/popover";
import { Progress } from "#/components/ui/progress";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import {
	InfoTab,
	MediaTab,
	MetadataTab,
	PricingTab,
	RequirementsTab,
	WhatYouWillLearnTab,
} from "#/features/instructor/courses/components/course-form/tab-forms";
import type { ICourse } from "#/features/instructor/courses/types";
import { CourseSectionTab } from "#/features/instructor/courses/views/tabs/sections";
import { CourseAttendanceTab } from "#/features/shared/attendance/components/attendance-tab";
import { useSubmitForReview } from "#/features/shared/course-review/mutations";
import { cn } from "#/lib/utils";

// Resource Management and Publishing nav groups are temporarily hidden (not
// deleted) — see the commented-out NAV_GROUPS entries below. Re-add these
// imports alongside them to restore.
// import { CourseAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
// import { CourseAssignmentsTab } from "#/features/instructor/courses/views/tabs/assignments";
// import { CourseResourcesTab } from "#/features/instructor/courses/views/tabs/resources";
// import { CourseReviewTab } from "#/features/instructor/courses/views/tabs/review";
// import { CourseQaTab } from "#/features/shared/qa/components/qa-tab";
// import { CourseQuizzesTab } from "#/features/shared/quizzes/components/quizzes-tab";

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
}

type NavItem = { key: string; label: string; icon: LucideIcon };

const NAV_GROUPS = [
	{
		label: "Course Information",
		items: [
			{ key: "info", label: "Info", icon: FileTextIcon },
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
	// Temporarily hidden — components/routes are untouched, just not linked
	// from the nav. Restore by uncommenting this block + the matching imports
	// and renderActiveNav cases.
	// {
	// 	label: "Resource Management",
	// 	items: [
	// 		{ key: "announcements", label: "Announcements", icon: MegaphoneIcon },
	// 		{ key: "qa", label: "Q&A", icon: MessagesSquareIcon },
	// 		{ key: "quizzes", label: "Quizzes", icon: ListChecksIcon },
	// 		{ key: "resources", label: "Resources", icon: FolderIcon },
	// 		{
	// 			key: "assignments",
	// 			label: "Assignments",
	// 			icon: ClipboardListIcon,
	// 		},
	// 	],
	// },
	// {
	// 	label: "Publishing",
	// 	items: [{ key: "review", label: "Review", icon: HandshakeIcon }],
	// },
] as const satisfies readonly { label: string; items: readonly NavItem[] }[];

type NavKey = (typeof NAV_GROUPS)[number]["items"][number]["key"];

const COMPLETION_CHECKS: {
	label: string;
	/** The builder section this step is completed in. */
	navKey: NavKey;
	check: (course: ICourse) => boolean;
}[] = [
	{ label: "Title", navKey: "info", check: (c) => c.title.length > 0 },
	{ label: "Description", navKey: "info", check: (c) => !!c.description },
	{
		label: "Category",
		navKey: "metadata",
		check: (c) => c.categoryId != null || c.category != null,
	},
	{ label: "Thumbnail", navKey: "media", check: (c) => !!c.thumbnail },
	{
		label: "Pricing",
		navKey: "pricing",
		check: (c) => c.isFree || c.price > 0,
	},
	{
		label: "Curriculum",
		navKey: "curriculum",
		check: (c) => (c.sectionsCount ?? 0) > 0,
	},
];

/** Ordered setup track used to guide the instructor to the next gap. */
const SETUP_TRACK: NavKey[] = [
	"info",
	"metadata",
	"media",
	"pricing",
	"curriculum",
];

/** Flat key → label lookup across all nav groups. */
const NAV_LABELS = new Map<string, string>();
for (const group of NAV_GROUPS) {
	for (const item of group.items) NAV_LABELS.set(item.key, item.label);
}

/**
 * Completion of a nav section: `true`/`false` when the section has setup
 * criteria, `undefined` when it has none (so no badge is shown).
 */
function navCompletion(key: NavKey, course: ICourse): boolean | undefined {
	const steps = COMPLETION_CHECKS.filter((s) => s.navKey === key);
	if (steps.length === 0) return undefined;
	return steps.every((s) => s.check(course));
}

function NavButton({
	item,
	active,
	onSelect,
	reduce,
	completion,
}: {
	item: NavItem;
	active: boolean;
	onSelect: (key: string) => void;
	reduce: boolean;
	/** Section setup state; `undefined` when the section has no criteria. */
	completion: boolean | undefined;
}) {
	const Icon = item.icon;
	return (
		<button
			type="button"
			onClick={() => onSelect(item.key)}
			aria-current={active ? "page" : undefined}
			className={cn(
				"relative flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
				active
					? "font-medium text-primary-foreground"
					: "text-muted-foreground hover:bg-muted hover:text-foreground",
			)}
		>
			{active && (
				<motion.span
					layoutId="builder-nav-active"
					className="absolute inset-0 rounded-md bg-primary shadow-sm"
					transition={
						reduce
							? { duration: 0 }
							: { type: "spring", stiffness: 500, damping: 38 }
					}
				/>
			)}
			<Icon className="relative z-10 size-4 shrink-0" />
			<span className="relative z-10 truncate">{item.label}</span>
			{completion === true && (
				<CircleCheckIcon
					className={cn(
						"relative z-10 ml-auto size-3.5 shrink-0",
						active ? "text-primary-foreground/90" : "text-primary",
					)}
				/>
			)}
			{completion === false && (
				<span
					className={cn(
						"relative z-10 ml-auto size-2 shrink-0 rounded-full",
						active ? "bg-primary-foreground/70" : "bg-amber-500/80",
					)}
					aria-hidden
				/>
			)}
		</button>
	);
}

export function CourseBuilderLayout({
	course,
	courseId,
}: CourseBuilderLayoutProps) {
	const [activeNav, setActiveNav] = useState<NavKey>("info");
	const [checklistOpen, setChecklistOpen] = useState(false);
	const reduce = useReducedMotion() ?? false;
	const submitForReview = useSubmitForReview(courseId);

	const completedCount = COMPLETION_CHECKS.filter(({ check }) =>
		check(course),
	).length;
	const totalChecks = COMPLETION_CHECKS.length;
	const completionPercent = Math.round((completedCount / totalChecks) * 100);
	const isComplete = completedCount === totalChecks;

	// The first section on the setup track that still has a gap — used to guide
	// the instructor straight to the next thing to do.
	const nextKey = SETUP_TRACK.find((k) => navCompletion(k, course) === false);
	const nextStep = nextKey
		? { key: nextKey, label: NAV_LABELS.get(nextKey) ?? "" }
		: undefined;

	function goToStep(key: NavKey) {
		setActiveNav(key);
		setChecklistOpen(false);
	}

	function renderActiveNav() {
		switch (activeNav) {
			case "info":
				return <InfoTab course={course} />;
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
			// Resource Management / Publishing cases removed along with their
			// NAV_GROUPS entries above — see the comment there to restore:
			// case "resources": return <CourseResourcesTab courseId={courseId} />;
			// case "assignments": return <CourseAssignmentsTab courseId={courseId} />;
			// case "announcements": return <CourseAnnouncementsTab courseId={courseId} />;
			// case "quizzes": return <CourseQuizzesTab courseId={courseId} />;
			// case "qa": return <CourseQaTab courseId={courseId} />;
			// case "review": return <CourseReviewTab course={course} courseId={courseId} />;
			default:
				return null;
		}
	}

	return (
		<div className="flex h-full min-h-0 flex-col gap-4">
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

					<Popover open={checklistOpen} onOpenChange={setChecklistOpen}>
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
								<span
									className={cn(
										"flex items-center gap-1 whitespace-nowrap text-xs tabular-nums transition-colors",
										isComplete
											? "font-medium text-primary"
											: "text-muted-foreground group-hover:text-foreground",
									)}
								>
									<AnimatePresence>
										{isComplete && (
											<motion.span
												initial={
													reduce ? false : { scale: 0, rotate: -30, opacity: 0 }
												}
												animate={{ scale: 1, rotate: 0, opacity: 1 }}
												exit={{ scale: 0, opacity: 0 }}
												transition={{
													type: "spring",
													stiffness: 500,
													damping: 24,
												}}
												className="flex"
											>
												<CircleCheckIcon className="size-3.5" />
											</motion.span>
										)}
									</AnimatePresence>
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
										? "All set — your course is ready to publish."
										: `${completedCount} of ${totalChecks} steps complete`}
								</PopoverDescription>
							</PopoverHeader>
							<ul className="mt-1 flex flex-col gap-0.5">
								{COMPLETION_CHECKS.map(({ label, navKey, check }) => {
									const done = check(course);
									return (
										<li key={label}>
											<button
												type="button"
												onClick={() => goToStep(navKey)}
												className="group/row flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted"
											>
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
												<ChevronRightIcon className="ml-auto size-3.5 shrink-0 text-muted-foreground/50 opacity-0 transition-opacity group-hover/row:opacity-100" />
											</button>
										</li>
									);
								})}
							</ul>
							{!isComplete && nextStep && (
								<Button
									size="sm"
									className="mt-3 w-full"
									onClick={() => goToStep(nextStep.key)}
								>
									Continue setup: {nextStep.label}
									<ChevronRightIcon className="size-4" />
								</Button>
							)}
						</PopoverContent>
					</Popover>
				</div>

				<div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
					{nextStep && !course.isPublished && (
						<Button
							variant="outline"
							onClick={() => setActiveNav(nextStep.key)}
							className="w-full sm:w-auto"
						>
							Next: {nextStep.label}
							<ChevronRightIcon className="size-4" />
						</Button>
					)}
					{course.status === "pending" ? (
						<Badge
							variant="secondary"
							className="w-full justify-center py-2 sm:w-auto"
						>
							Waiting for admin review
						</Badge>
					) : (
						<Button
							variant={course.isPublished ? "outline" : "default"}
							disabled={submitForReview.isPending}
							onClick={() => submitForReview.mutate()}
							className="w-full sm:w-auto"
						>
							{submitForReview.isPending && (
								<Spinner data-icon="inline-start" />
							)}
							{course.isPublished
								? "Submit for review to unpublish"
								: "Submit for review"}
						</Button>
					)}
				</div>
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:gap-6">
				<div className="lg:hidden">
					<Select
						value={activeNav}
						onValueChange={(value) => setActiveNav(value as NavKey)}
					>
						<SelectTrigger className="w-full">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{NAV_GROUPS.map((group) => (
								<SelectGroup key={group.label}>
									<SelectLabel>{group.label}</SelectLabel>
									{group.items.map(({ key, label, icon: Icon }) => (
										<SelectItem key={key} value={key}>
											<Icon />
											{label}
										</SelectItem>
									))}
								</SelectGroup>
							))}
						</SelectContent>
					</Select>
				</div>

				<nav
					aria-label="Course sections"
					className="hidden w-56 shrink-0 lg:block lg:self-stretch lg:overflow-y-auto"
				>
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
									onSelect={(key) => setActiveNav(key as NavKey)}
									reduce={reduce}
									completion={navCompletion(item.key as NavKey, course)}
								/>
							))}
						</div>
					))}
				</nav>

				<div className="min-h-0 min-w-0 flex-1">
					<AnimatePresence mode="wait" initial={false}>
						<motion.div
							key={activeNav}
							className="h-full"
							initial={reduce ? false : { opacity: 0, y: 8 }}
							animate={{ opacity: 1, y: 0 }}
							exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
							transition={{ duration: reduce ? 0 : 0.18, ease: "easeOut" }}
						>
							{renderActiveNav()}
						</motion.div>
					</AnimatePresence>
				</div>
			</div>
		</div>
	);
}
