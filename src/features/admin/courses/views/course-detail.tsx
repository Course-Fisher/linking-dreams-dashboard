"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LayersIcon, SquarePenIcon, UsersIcon } from "lucide-react";
import { StatCard } from "#/components/shared/stat-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { ModuleMatrix } from "#/features/admin/course-modules/components/module-matrix";
import { getCourseOptions } from "#/features/admin/courses/queries";
import { CoursePreviewButton } from "#/features/admin/courses/views/details";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import {
	CourseChatPanel,
	CourseChatTab,
	getChatUnreadForCourseOptions,
} from "#/features/shared/course-chat";
import { CourseQaTab } from "#/features/shared/qa/components/qa-tab";

export function CourseDetailPage({ courseId }: { courseId: string }) {
	const { data: course, isLoading } = useQuery(getCourseOptions(courseId));
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<header className="flex flex-wrap items-center gap-2 px-4 pt-4">
				<div className="min-w-0 flex-1">
					{isLoading ? (
						<Skeleton className="h-8 w-64" />
					) : (
						<h1 className="truncate font-bold text-2xl tracking-[-0.02em]">
							{course?.title ?? "Course"}
						</h1>
					)}
					{course && (
						<div className="mt-1 flex flex-wrap items-center gap-2">
							<Badge variant={course.isPublished ? "success" : "neutral"}>
								{course.isPublished ? "Published" : "Draft"}
							</Badge>
							{course.category && (
								<Badge variant="neutral">{course.category.title}</Badge>
							)}
						</div>
					)}
				</div>
				<div className="flex shrink-0 flex-wrap items-center gap-2">
					<CoursePreviewButton courseId={courseId} />
					<Button asChild>
						<Link to="/admin/courses/$courseId/edit" params={{ courseId }}>
							<SquarePenIcon />
							Open builder
						</Link>
					</Button>
				</div>
			</header>

			<Tabs
				defaultValue="preview"
				className="flex min-h-0 flex-1 flex-col px-4 pb-4"
			>
				<TabsList className="w-full">
					<TabsTrigger value="preview">Preview</TabsTrigger>
					<TabsTrigger value="modules">Modules</TabsTrigger>
					<TabsTrigger value="chat">Group chat</TabsTrigger>
					<TabsTrigger value="qa">Q&amp;A</TabsTrigger>
					<TabsTrigger value="insights">Insights</TabsTrigger>
				</TabsList>

				<TabsContent
					value="preview"
					className="flex min-h-0 flex-1 flex-col gap-4 pt-4"
				>
					<div className="grid gap-4 sm:grid-cols-2">
						<StatCard
							label="Sections"
							value={course?.sectionsCount ?? 0}
							icon={LayersIcon}
						/>
						<StatCard
							label="Unread chat"
							value={unread?.unreadCount ?? 0}
							icon={UsersIcon}
						/>
					</div>

					<div className="flex min-h-0 flex-1 flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
						<div className="flex items-center justify-between">
							<h3 className="font-semibold text-sm">Group chat</h3>
							{unread && unread.unreadCount > 0 && (
								<Badge variant="info">{unread.unreadCount} unread</Badge>
							)}
						</div>
						<div className="flex max-h-112 min-h-80 flex-1 flex-col">
							<CourseChatPanel courseId={courseId} canManage />
						</div>
					</div>
				</TabsContent>

				<TabsContent
					value="modules"
					className="flex min-h-0 flex-1 flex-col pt-4"
				>
					<CourseSectionTab
						courseId={courseId}
						courseIsFree={course?.isFree}
						courseIsPublished={course?.isPublished}
					/>
				</TabsContent>

				<TabsContent value="chat" className="flex min-h-0 flex-1 flex-col pt-4">
					<CourseChatTab courseId={courseId} />
				</TabsContent>

				<TabsContent value="qa" className="flex min-h-0 flex-1 flex-col pt-4">
					<CourseQaTab courseId={courseId} />
				</TabsContent>

				<TabsContent
					value="insights"
					className="flex min-h-0 flex-1 flex-col pt-4"
				>
					<ModuleMatrix courseId={courseId} />
				</TabsContent>
			</Tabs>
		</div>
	);
}
