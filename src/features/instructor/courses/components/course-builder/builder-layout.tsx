"use client";

import { BookOpenIcon, FileTextIcon } from "lucide-react";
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
import { CourseForm } from "#/features/instructor/courses/components/course-form";
import { useUpdateCourse } from "#/features/instructor/courses/mutations";
import type { ICourse } from "#/features/instructor/courses/types";
import { CourseAnnouncementsTab } from "#/features/instructor/courses/views/tabs/announcements";
import { CourseEnrollmentsTab } from "#/features/instructor/courses/views/tabs/enrollments";
import { CourseResourcesTab } from "#/features/instructor/courses/views/tabs/resources";
import { CourseReviewsTab } from "#/features/instructor/courses/views/tabs/reviews";
import { CourseSectionTab } from "#/features/instructor/courses/views/tabs/sections";
import { CourseWishlistsTab } from "#/features/instructor/courses/views/tabs/wishlists";
import { CourseCertificatesTab } from "#/features/shared/certificates/components/certificates-tab";
import { CourseProgressTab } from "#/features/shared/progress/components/progress-tab";
import { CourseQaTab } from "#/features/shared/qa/components/qa-tab";
import { CourseQuizzesTab } from "#/features/shared/quizzes/components/quizzes-tab";
import { cn } from "#/lib/utils";

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
}

const PRIMARY_NAV = [
	{ key: "basics", label: "Basics", icon: FileTextIcon },
	{ key: "curriculum", label: "Curriculum", icon: BookOpenIcon },
] as const;

const SECONDARY_NAV = [
	{ key: "resources", label: "Resources" },
	{ key: "announcements", label: "Announcements" },
	{ key: "enrollments", label: "Enrollments" },
	{ key: "reviews", label: "Reviews" },
	{ key: "wishlists", label: "Wishlists" },
	{ key: "quizzes", label: "Quizzes" },
	{ key: "qa", label: "Q&A" },
	{ key: "progress", label: "Progress" },
	{ key: "certificates", label: "Certificates" },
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
}: CourseBuilderLayoutProps) {
	const [activeNav, setActiveNav] = useState<NavKey>("basics");
	const updateMutation = useUpdateCourse();

	const completedCount = COMPLETION_CHECKS.filter(({ check }) =>
		check(course),
	).length;
	const completionPercent = Math.round(
		(completedCount / COMPLETION_CHECKS.length) * 100,
	);

	function renderActiveNav() {
		switch (activeNav) {
			case "basics":
				return <CourseForm course={course} />;
			case "curriculum":
				return <CourseSectionTab courseId={courseId} />;
			case "resources":
				return <CourseResourcesTab courseId={courseId} />;
			case "announcements":
				return <CourseAnnouncementsTab courseId={courseId} />;
			case "enrollments":
				return <CourseEnrollmentsTab courseId={courseId} />;
			case "reviews":
				return <CourseReviewsTab courseId={courseId} />;
			case "wishlists":
				return <CourseWishlistsTab courseId={courseId} />;
			case "quizzes":
				return <CourseQuizzesTab courseId={courseId} />;
			case "qa":
				return <CourseQaTab courseId={courseId} />;
			case "progress":
				return <CourseProgressTab courseId={courseId} />;
			case "certificates":
				return <CourseCertificatesTab courseId={courseId} />;
			default:
				return null;
		}
	}

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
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

			<div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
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

				<div className="min-w-0 flex-1">{renderActiveNav()}</div>
			</div>
		</div>
	);
}
