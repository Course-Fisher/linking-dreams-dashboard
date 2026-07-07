"use client";

import {
	AwardIcon,
	BookOpenIcon,
	CalendarClockIcon,
	CircleCheckIcon,
	CircleIcon,
	FileTextIcon,
	FolderIcon,
	HeartIcon,
	ImageIcon,
	ListChecksIcon,
	type LucideIcon,
	MegaphoneIcon,
	MessagesSquareIcon,
	SlidersHorizontalIcon,
	StarIcon,
	TagIcon,
	TrendingUpIcon,
	UsersIcon,
} from "lucide-react";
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
	BasicInfoTab,
	MediaTab,
	MetadataTab,
	PricingTab,
} from "#/features/admin/courses/components/course-form/tab-forms";
import { useUpdateCourse } from "#/features/admin/courses/mutations";
import type { ICourse } from "#/features/admin/courses/types";
import { CourseAnnouncementsTab } from "#/features/admin/courses/views/tabs/announcements";
import { CourseEnrollmentsTab } from "#/features/admin/courses/views/tabs/enrollments";
import { CourseResourcesTab } from "#/features/admin/courses/views/tabs/resources";
import { CourseReviewsTab } from "#/features/admin/courses/views/tabs/reviews";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import { CourseWishlistsTab } from "#/features/admin/courses/views/tabs/wishlists";
import { CourseAttendanceTab } from "#/features/shared/attendance/components/attendance-tab";
import { CourseCertificatesTab } from "#/features/shared/certificates/components/certificates-tab";
import { CourseProgressTab } from "#/features/shared/progress/components/progress-tab";
import { CourseQaTab } from "#/features/shared/qa/components/qa-tab";
import { CourseQuizzesTab } from "#/features/shared/quizzes/components/quizzes-tab";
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
			{ key: "metadata", label: "Metadata", icon: SlidersHorizontalIcon },
			{ key: "media", label: "Media", icon: ImageIcon },
			{ key: "pricing", label: "Pricing", icon: TagIcon },
		],
	},
	{
		label: "Course Structure",
		items: [
			{ key: "curriculum", label: "Curriculum", icon: BookOpenIcon },
			{ key: "attendance", label: "Attendance", icon: CalendarClockIcon },
		],
	},
	{
		label: "Resource Management",
		items: [
			{ key: "announcements", label: "Announcements", icon: MegaphoneIcon },
			{ key: "qa", label: "Q&A", icon: MessagesSquareIcon },
			{ key: "quizzes", label: "Quizzes", icon: ListChecksIcon },
			{ key: "resources", label: "Resources", icon: FolderIcon },
		],
	},
	{
		label: "Learner Insights",
		items: [
			{ key: "enrollments", label: "Enrollments", icon: UsersIcon },
			{ key: "reviews", label: "Reviews", icon: StarIcon },
			{ key: "wishlists", label: "Wishlists", icon: HeartIcon },
			{ key: "progress", label: "Progress", icon: TrendingUpIcon },
			{ key: "certificates", label: "Certificates", icon: AwardIcon },
		],
	},
] as const satisfies readonly { label: string; items: readonly NavItem[] }[];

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

type NavKey = (typeof NAV_GROUPS)[number]["items"][number]["key"];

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

export function CourseBuilderLayout({
	course,
	courseId,
}: CourseBuilderLayoutProps) {
	const [activeNav, setActiveNav] = useState<NavKey>("basics");
	const updateMutation = useUpdateCourse();

	const completedCount = COMPLETION_CHECKS.filter(({ check }) =>
		check(course),
	).length;
	const totalChecks = COMPLETION_CHECKS.length;
	const completionPercent = Math.round((completedCount / totalChecks) * 100);
	const isComplete = completedCount === totalChecks;

	function renderActiveNav() {
		switch (activeNav) {
			case "basics":
				return <BasicInfoTab course={course} />;
			case "metadata":
				return <MetadataTab course={course} />;
			case "media":
				return <MediaTab course={course} />;
			case "pricing":
				return <PricingTab course={course} />;
			case "curriculum":
				return <CourseSectionTab courseId={courseId} />;
			case "attendance":
				return <CourseAttendanceTab courseId={courseId} />;
			case "resources":
				return <CourseResourcesTab courseId={courseId} />;
			case "announcements":
				return <CourseAnnouncementsTab courseId={courseId} />;
			case "quizzes":
				return <CourseQuizzesTab courseId={courseId} />;
			case "qa":
				return <CourseQaTab courseId={courseId} />;
			case "enrollments":
				return <CourseEnrollmentsTab courseId={courseId} />;
			case "reviews":
				return <CourseReviewsTab courseId={courseId} />;
			case "wishlists":
				return <CourseWishlistsTab courseId={courseId} />;
			case "progress":
				return <CourseProgressTab courseId={courseId} />;
			case "certificates":
				return <CourseCertificatesTab courseId={courseId} />;
			default:
				return null;
		}
	}

	return (
		<div className="flex min-h-0 flex-col gap-4 lg:h-full">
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
									{completionPercent}% complete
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

				<Button
					variant={course.isPublished ? "outline" : "default"}
					disabled={updateMutation.isPending}
					onClick={() =>
						updateMutation.mutate({
							id: courseId,
							data: { isPublished: !course.isPublished },
						})
					}
					className="w-full shrink-0 sm:w-auto"
				>
					{updateMutation.isPending && <Spinner />}
					{course.isPublished ? "Unpublish" : "Publish"}
				</Button>
			</div>

			<div className="flex flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-6">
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
								/>
							))}
						</div>
					))}
				</nav>

				<div className="min-w-0 flex-1 lg:min-h-0">{renderActiveNav()}</div>
			</div>
		</div>
	);
}
