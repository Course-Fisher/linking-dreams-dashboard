"use client";

import {
	BookOpenIcon,
	FileTextIcon,
	ImageIcon,
	SettingsIcon,
	TagIcon,
} from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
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
	PricingTab,
	SettingsTab,
} from "#/features/shared/courses/components/course-form/tab-forms";
import { useUpdateCourse } from "#/features/shared/courses/mutations";
import type { ICourse } from "#/features/shared/courses/types";
import { CourseAnnouncementsTab } from "#/features/shared/courses/views/tabs/announcements";
import { CourseEnrollmentsTab } from "#/features/shared/courses/views/tabs/enrollments";
import { CourseResourcesTab } from "#/features/shared/courses/views/tabs/resources";
import { CourseReviewsTab } from "#/features/shared/courses/views/tabs/reviews";
import { CourseSectionTab } from "#/features/shared/courses/views/tabs/sections";
import { CourseWishlistsTab } from "#/features/shared/courses/views/tabs/wishlists";
import { ScrollArea } from "#/components/ui/scroll-area";
import { cn } from "#/lib/utils";

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
	isAdmin?: boolean;
}

const PRIMARY_NAV = [
	{ key: "curriculum", label: "Curriculum", icon: BookOpenIcon },
	{ key: "basics", label: "Basics", icon: FileTextIcon },
	{ key: "media", label: "Media", icon: ImageIcon },
	{ key: "pricing", label: "Pricing", icon: TagIcon },
	{ key: "settings", label: "Settings", icon: SettingsIcon },
] as const;

const SECONDARY_NAV = [
	{ key: "resources", label: "Resources" },
	{ key: "announcements", label: "Announcements" },
	{ key: "enrollments", label: "Enrollments" },
	{ key: "reviews", label: "Reviews" },
	{ key: "wishlists", label: "Wishlists" },
] as const;

const COMPLETION_CHECKS: {
	label: string;
	check: (course: ICourse) => boolean;
}[] = [
	{ label: "Title", check: (c) => c.title.length > 0 },
	{ label: "Description", check: (c) => !!c.description },
	{ label: "Category", check: (c) => c.categoryId !== undefined },
	{ label: "Thumbnail", check: (c) => !!c.thumbnail },
	{ label: "Pricing", check: (c) => c.isFree || c.price > 0 },
];

type NavKey =
	| (typeof PRIMARY_NAV)[number]["key"]
	| (typeof SECONDARY_NAV)[number]["key"];

export function CourseBuilderLayout({
	course,
	courseId,
	isAdmin,
}: CourseBuilderLayoutProps) {
	const [activeNav, setActiveNav] = useState<NavKey>("curriculum");

	const updateMutation = useUpdateCourse(!!isAdmin);

	const completedCount = COMPLETION_CHECKS.filter(({ check }) =>
		check(course),
	).length;
	const completionPercent = Math.round(
		(completedCount / COMPLETION_CHECKS.length) * 100,
	);

	function renderActiveNav() {
		switch (activeNav) {
			case "curriculum":
				return <CourseSectionTab courseId={courseId} isAdmin={isAdmin} />;
			case "basics":
				return <BasicInfoTab course={course} isAdmin={isAdmin} />;
			case "media":
				return <MediaTab course={course} isAdmin={isAdmin} />;
			case "pricing":
				return <PricingTab course={course} isAdmin={isAdmin} />;
			case "settings":
				return <SettingsTab course={course} isAdmin={isAdmin} />;
			case "resources":
				return <CourseResourcesTab courseId={courseId} isAdmin={isAdmin} />;
			case "announcements":
				return <CourseAnnouncementsTab courseId={courseId} isAdmin={isAdmin} />;
			case "enrollments":
				return <CourseEnrollmentsTab courseId={courseId} isAdmin={isAdmin} />;
			case "reviews":
				return <CourseReviewsTab courseId={courseId} isAdmin={isAdmin} />;
			case "wishlists":
				return <CourseWishlistsTab courseId={courseId} isAdmin={isAdmin} />;
			default:
				return null;
		}
	}

	return (
		<div className="flex h-[calc(100svh-80px)] flex-col gap-4">
			<div className="flex shrink-0 flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex min-w-0 flex-col gap-1">
					<div className="flex items-center gap-2">
						<h1 className="truncate text-lg font-semibold">{course.title}</h1>
						<Badge
							variant={course.isPublished ? "default" : "outline"}
							className="shrink-0"
						>
							{course.isPublished ? "Published" : "Draft"}
						</Badge>
					</div>
					<div className="flex items-center gap-2">
						<Progress value={completionPercent} className="w-40 max-w-[50vw]" />
						<span className="whitespace-nowrap text-xs text-muted-foreground">
							{completionPercent}% complete
						</span>
					</div>
				</div>
				{!isAdmin && (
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
				)}
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:gap-6">
				{/* Mobile section picker — replaces the sidebar below the lg breakpoint */}
				<div className="lg:hidden">
					<Select
						value={activeNav}
						onValueChange={(value) => setActiveNav(value as NavKey)}
					>
						<SelectTrigger className="w-full">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectGroup>
								<SelectLabel>Course</SelectLabel>
								{PRIMARY_NAV.map(({ key, label, icon: Icon }) => (
									<SelectItem key={key} value={key}>
										<Icon />
										{label}
									</SelectItem>
								))}
							</SelectGroup>
							<SelectGroup>
								<SelectLabel>Manage</SelectLabel>
								{SECONDARY_NAV.map(({ key, label }) => (
									<SelectItem key={key} value={key}>
										{label}
									</SelectItem>
								))}
							</SelectGroup>
						</SelectContent>
					</Select>
				</div>

				<nav className="hidden w-56 shrink-0 flex-col gap-4 lg:flex">
					<div className="flex flex-col gap-1">
						{PRIMARY_NAV.map(({ key, label, icon: Icon }) => (
							<button
								key={key}
								type="button"
								onClick={() => setActiveNav(key)}
								className={cn(
									"flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
									activeNav === key
										? "bg-primary text-primary-foreground"
										: "text-muted-foreground hover:bg-muted hover:text-foreground",
								)}
							>
								<Icon className="size-4" />
								{label}
							</button>
						))}
					</div>
					<div className="flex flex-col gap-1 border-t pt-4">
						{SECONDARY_NAV.map(({ key, label }) => (
							<button
								key={key}
								type="button"
								onClick={() => setActiveNav(key)}
								className={cn(
									"flex w-full items-center rounded-md px-3 py-2 text-sm transition-colors",
									activeNav === key
										? "bg-primary text-primary-foreground"
										: "text-muted-foreground hover:bg-muted hover:text-foreground",
								)}
							>
								{label}
							</button>
						))}
					</div>
				</nav>

				<ScrollArea className="min-w-0 flex-1">
					<div className="pr-3">{renderActiveNav()}</div>
				</ScrollArea>
			</div>
		</div>
	);
}
