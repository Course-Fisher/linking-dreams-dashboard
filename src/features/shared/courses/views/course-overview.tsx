import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LayersIcon, SquarePenIcon, UsersIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ListCard } from "#/components/shared/list-card";
import { StatCard } from "#/components/shared/stat-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import {
	CourseChatPanel,
	getChatUnreadForCourseOptions,
} from "#/features/shared/course-chat";
import type { ICourse } from "#/features/shared/courses/types";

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
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
				<div className="min-w-0 flex-1">
					{isLoading ? (
						<Skeleton className="h-8 w-64" />
					) : (
						<h1 className="font-bold text-xl tracking-[-0.02em] break-words sm:truncate sm:text-2xl">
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
				<div className="flex flex-wrap items-center gap-2 sm:shrink-0">
					{previewAction}
					<Button asChild>
						<Link to={editTo} params={{ courseId }}>
							<SquarePenIcon />
							Open builder
						</Link>
					</Button>
				</div>
			</header>

			<div className="grid gap-4 sm:grid-cols-2">
				<StatCard
					label="Sections"
					value={course?.sectionsCount ?? 0}
					icon={LayersIcon}
					link={{ to: editTo, search: { tab: "curriculum" } }}
					linkLabel="Open curriculum"
				/>
				<StatCard
					label="Unread chat"
					value={unread?.unreadCount ?? 0}
					icon={UsersIcon}
					link={{ to: editTo, search: { tab: "chat" } }}
					linkLabel="Open group chat"
				/>
			</div>

			<ListCard
				fill={false}
				title="Group chat"
				description="One room for the whole cohort, the instructor and everyone enrolled"
				action={
					<div className="flex items-center gap-2">
						{unread && unread.unreadCount > 0 && (
							<Badge variant="info">{unread.unreadCount} unread</Badge>
						)}
						<Button size="sm" variant="outline" asChild>
							<Link to={editTo} params={{ courseId }} search={{ tab: "chat" }}>
								Open full room
							</Link>
						</Button>
					</div>
				}
			>
				<div className="flex max-h-112 min-h-80 flex-col py-2">
					<CourseChatPanel courseId={courseId} canManage />
				</div>
			</ListCard>
		</div>
	);
}
