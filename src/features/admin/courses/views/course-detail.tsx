"use client";

import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	LayersIcon,
	MessagesSquareIcon,
	SquarePenIcon,
	UsersIcon,
} from "lucide-react";
import { StatCard } from "#/components/shared/stat-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Item,
	ItemContent,
	ItemDescription,
	ItemGroup,
	ItemTitle,
} from "#/components/ui/item";
import { Skeleton } from "#/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { ModuleMatrix } from "#/features/admin/course-modules/components/module-matrix";
import { getCourseOptions } from "#/features/admin/courses/queries";
import { CoursePreviewButton } from "#/features/admin/courses/views/details";
import { CourseSectionTab } from "#/features/admin/courses/views/tabs/sections";
import {
	CourseChatPanel,
	getChatUnreadForCourseOptions,
} from "#/features/shared/course-chat";
import {
	CourseForumTab,
	getRecentThreadsOptions,
} from "#/features/shared/forums";
import { CourseQaTab } from "#/features/shared/qa/components/qa-tab";
import { formatRelativeTime } from "#/lib/date";

export function CourseDetailPage({ courseId }: { courseId: string }) {
	const { data: course, isLoading } = useQuery(getCourseOptions(courseId));
	const { data: threads } = useQuery(getRecentThreadsOptions(courseId, 5));
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	const recentThreads = threads?.data ?? [];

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
					<TabsTrigger value="forums">Forums</TabsTrigger>
					<TabsTrigger value="discussions">Discussions</TabsTrigger>
					<TabsTrigger value="insights">Insights</TabsTrigger>
				</TabsList>

				<TabsContent
					value="preview"
					className="flex min-h-0 flex-1 flex-col gap-4 pt-4"
				>
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
						<StatCard
							label="Sections"
							value={course?.sectionsCount ?? 0}
							icon={LayersIcon}
						/>
						<StatCard
							label="Forum threads"
							value={recentThreads.length}
							icon={MessagesSquareIcon}
							hint={threads?.hasMore ? "Showing the 5 most recent" : undefined}
						/>
						<StatCard
							label="Unread chat"
							value={unread?.unreadCount ?? 0}
							icon={UsersIcon}
						/>
					</div>

					<div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
						<div className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
							<h3 className="font-semibold text-sm">Recent threads</h3>
							{recentThreads.length === 0 ? (
								<p className="py-6 text-center text-muted-foreground text-sm">
									No threads yet.
								</p>
							) : (
								<div className="min-h-0 flex-1 overflow-y-auto">
									<ItemGroup>
										{recentThreads.map((thread) => (
											<Item key={thread.id}>
												<ItemContent>
													<ItemTitle className="truncate">
														{thread.title}
													</ItemTitle>
													<ItemDescription>
														{thread.author?.name ?? "Learner"} ·{" "}
														{formatRelativeTime(thread.lastActivityAt)} ·{" "}
														{thread.replyCount} replies
													</ItemDescription>
												</ItemContent>
											</Item>
										))}
									</ItemGroup>
								</div>
							)}
						</div>

						<div className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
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

				<TabsContent
					value="forums"
					className="flex min-h-0 flex-1 flex-col pt-4"
				>
					<CourseForumTab courseId={courseId} />
				</TabsContent>

				<TabsContent
					value="discussions"
					className="flex min-h-0 flex-1 flex-col pt-4"
				>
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
