import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
	LayersIcon,
	MessagesSquareIcon,
	SquarePenIcon,
	UsersIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { ListCard } from "#/components/shared/list-card";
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
import {
	CourseChatPanel,
	getChatUnreadForCourseOptions,
} from "#/features/shared/course-chat";
import type { ICourse } from "#/features/shared/courses/types";
import { getRecentThreadsOptions } from "#/features/shared/forums";
import { formatRelativeTime } from "#/lib/date";

interface CourseOverviewProps<CourseKey extends QueryKey> {
	courseId: string;
	courseOptions: UseQueryOptions<ICourse, Error, ICourse, CourseKey>;
	editTo:
		| "/admin/courses/$courseId/edit"
		| "/instructor/courses/$courseId/edit";
	previewAction?: ReactNode;
}

export function CourseOverviewView<CourseKey extends QueryKey>({
	courseId,
	courseOptions,
	editTo,
	previewAction,
}: CourseOverviewProps<CourseKey>) {
	const { data: course, isLoading } = useQuery(courseOptions);
	const { data: threads } = useQuery(getRecentThreadsOptions(courseId, 5));
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	const recentThreads = threads?.data ?? [];

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-center gap-2">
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
					{previewAction}
					<Button asChild>
						<Link to={editTo} params={{ courseId }}>
							<SquarePenIcon />
							Open builder
						</Link>
					</Button>
				</div>
			</header>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<StatCard
					label="Sections"
					value={course?.sectionsCount ?? 0}
					icon={LayersIcon}
					link={{ to: editTo, search: { tab: "curriculum" } }}
					linkLabel="Open curriculum"
				/>
				<StatCard
					label="Forum threads"
					value={recentThreads.length}
					icon={MessagesSquareIcon}
					hint={threads?.hasMore ? "Showing the 5 most recent" : undefined}
					link={{ to: editTo, search: { tab: "forums" } }}
					linkLabel="Open forum"
				/>
				<StatCard
					label="Unread chat"
					value={unread?.unreadCount ?? 0}
					icon={UsersIcon}
					link={{ to: editTo, search: { tab: "forums" } }}
					linkLabel="Open forums"
				/>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<ListCard
					fill={false}
					title="Forum"
					description="The most recent discussions"
					action={
						<Button size="sm" variant="outline" asChild>
							<Link
								to={editTo}
								params={{ courseId }}
								search={{ tab: "forums" }}
							>
								View all
							</Link>
						</Button>
					}
					isEmpty={recentThreads.length === 0}
					empty={
						<p className="py-6 text-center text-muted-foreground text-sm">
							No threads yet.
						</p>
					}
				>
					<ItemGroup>
						{recentThreads.map((thread) => (
							<Item key={thread.id}>
								<ItemContent>
									<ItemTitle className="truncate">{thread.title}</ItemTitle>
									<ItemDescription>
										{thread.author?.name ?? "Learner"} ·{" "}
										{formatRelativeTime(thread.lastActivityAt)} ·{" "}
										{thread.replyCount} replies
									</ItemDescription>
								</ItemContent>
							</Item>
						))}
					</ItemGroup>
				</ListCard>

				<ListCard
					fill={false}
					title="Group chat"
					description="One room for the whole cohort"
					action={
						unread && unread.unreadCount > 0 ? (
							<Badge variant="info">{unread.unreadCount} unread</Badge>
						) : null
					}
				>
					<div className="flex max-h-112 min-h-80 flex-col py-2">
						<CourseChatPanel courseId={courseId} canManage />
					</div>
				</ListCard>
			</div>
		</div>
	);
}
