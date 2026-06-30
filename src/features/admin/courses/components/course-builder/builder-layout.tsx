"use client";

import {
	BookOpenIcon,
	FileTextIcon,
	ImageIcon,
	SettingsIcon,
	TagIcon,
} from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Progress } from "#/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import {
	BasicInfoTab,
	MediaTab,
	PricingTab,
	SettingsTab,
} from "#/features/admin/courses/components/course-form/tab-forms";
import type { ICourse } from "#/features/admin/courses/types";
import { CourseAnnouncementsTab } from "#/features/admin/courses/views/tabs/announcements";
import { CourseEnrollmentsTab } from "#/features/admin/courses/views/tabs/enrollments";
import { CourseResourcesTab } from "#/features/admin/courses/views/tabs/resources";
import { CourseReviewsTab } from "#/features/admin/courses/views/tabs/reviews";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import { CourseWishlistsTab } from "#/features/admin/courses/views/tabs/wishlists";
import { CourseCertificatesTab } from "#/features/shared/certificates/components/certificates-tab";
import { CourseProgressTab } from "#/features/shared/progress/components/progress-tab";
import { CourseQaTab } from "#/features/shared/qa/components/qa-tab";
import { CourseQuizzesTab } from "#/features/shared/quizzes/components/quizzes-tab";

interface CourseBuilderLayoutProps {
	course: ICourse;
	courseId: string;
}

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

export function CourseBuilderLayout({
	course,
	courseId,
}: CourseBuilderLayoutProps) {
	const completedCount = COMPLETION_CHECKS.filter(({ check }) =>
		check(course),
	).length;
	const completionPercent = Math.round(
		(completedCount / COMPLETION_CHECKS.length) * 100,
	);

	return (
		<div className="flex flex-1 flex-col gap-4">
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
			</div>

			<Tabs
				defaultValue="curriculum"
				orientation="vertical"
				className="min-h-0 flex-1 flex-col lg:flex-row"
			>
				<TabsList
					variant="line"
					className="w-full shrink-0 flex-row gap-1 overflow-x-auto lg:w-56 lg:flex-col lg:overflow-x-visible"
				>
					<TabsTrigger value="curriculum" className="lg:justify-start">
						<BookOpenIcon data-icon="inline-start" />
						Curriculum
					</TabsTrigger>
					<TabsTrigger value="basics" className="lg:justify-start">
						<FileTextIcon data-icon="inline-start" />
						Basics
					</TabsTrigger>
					<TabsTrigger value="media" className="lg:justify-start">
						<ImageIcon data-icon="inline-start" />
						Media
					</TabsTrigger>
					<TabsTrigger value="pricing" className="lg:justify-start">
						<TagIcon data-icon="inline-start" />
						Pricing
					</TabsTrigger>
					<TabsTrigger value="settings" className="lg:justify-start">
						<SettingsIcon data-icon="inline-start" />
						Settings
					</TabsTrigger>
					<TabsTrigger value="resources" className="lg:justify-start">
						Resources
					</TabsTrigger>
					<TabsTrigger value="announcements" className="lg:justify-start">
						Announcements
					</TabsTrigger>
					<TabsTrigger value="enrollments" className="lg:justify-start">
						Enrollments
					</TabsTrigger>
					<TabsTrigger value="reviews" className="lg:justify-start">
						Reviews
					</TabsTrigger>
					<TabsTrigger value="wishlists" className="lg:justify-start">
						Wishlists
					</TabsTrigger>
					<TabsTrigger value="quizzes" className="lg:justify-start">
						Quizzes
					</TabsTrigger>
					<TabsTrigger value="qa" className="lg:justify-start">
						Q&amp;A
					</TabsTrigger>
					<TabsTrigger value="progress" className="lg:justify-start">
						Progress
					</TabsTrigger>
					<TabsTrigger value="certificates" className="lg:justify-start">
						Certificates
					</TabsTrigger>
				</TabsList>

				<TabsContent
					value="curriculum"
					className="min-h-0 flex-1 flex flex-col"
				>
					<CourseSectionTab courseId={courseId} />
				</TabsContent>
				<TabsContent value="basics" className="min-h-0 flex-1 flex flex-col">
					<BasicInfoTab course={course} />
				</TabsContent>
				<TabsContent value="media" className="min-h-0 flex-1 flex flex-col">
					<MediaTab course={course} />
				</TabsContent>
				<TabsContent value="pricing" className="min-h-0 flex-1 flex flex-col">
					<PricingTab course={course} />
				</TabsContent>
				<TabsContent value="settings" className="min-h-0 flex-1 flex flex-col">
					<SettingsTab course={course} />
				</TabsContent>
				<TabsContent value="resources" className="min-h-0 flex-1 flex flex-col">
					<CourseResourcesTab courseId={courseId} />
				</TabsContent>
				<TabsContent
					value="announcements"
					className="min-h-0 flex-1 flex flex-col"
				>
					<CourseAnnouncementsTab courseId={courseId} />
				</TabsContent>
				<TabsContent
					value="enrollments"
					className="min-h-0 flex-1 flex flex-col"
				>
					<CourseEnrollmentsTab courseId={courseId} />
				</TabsContent>
				<TabsContent value="reviews" className="min-h-0 flex-1 flex flex-col">
					<CourseReviewsTab courseId={courseId} />
				</TabsContent>
				<TabsContent value="wishlists" className="min-h-0 flex-1 flex flex-col">
					<CourseWishlistsTab courseId={courseId} />
				</TabsContent>
				<TabsContent value="quizzes" className="min-h-0 flex-1 flex flex-col">
					<CourseQuizzesTab courseId={courseId} />
				</TabsContent>
				<TabsContent value="qa" className="min-h-0 flex-1 flex flex-col">
					<CourseQaTab courseId={courseId} />
				</TabsContent>
				<TabsContent value="progress" className="min-h-0 flex-1 flex flex-col">
					<CourseProgressTab courseId={courseId} />
				</TabsContent>
				<TabsContent
					value="certificates"
					className="min-h-0 flex-1 flex flex-col"
				>
					<CourseCertificatesTab courseId={courseId} />
				</TabsContent>
			</Tabs>
		</div>
	);
}
