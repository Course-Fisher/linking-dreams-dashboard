"use client";

import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { SquarePenIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { ScrollArea } from "#/components/ui/scroll-area";
import { Skeleton } from "#/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import {
	CourseChatPanel,
	getChatUnreadForCourseOptions,
} from "#/features/shared/course-chat";
import { ModuleMatrix } from "#/features/shared/course-modules/components/module-matrix";
import type { ICourse } from "#/features/shared/courses/types";

interface CourseDetailViewProps<CourseKey extends QueryKey> {
	courseId: string;
	courseOptions: UseQueryOptions<ICourse, Error, ICourse, CourseKey>;
	editTo:
		| "/admin/courses/$courseId/edit"
		| "/instructor/courses/$courseId/edit";
	modules: ReactNode;
}

const STATUS_VARIANT: Record<
	string,
	"success" | "warning" | "info" | "neutral" | "destructive"
> = {
	draft: "neutral",
	pending: "warning",
	reviewed: "info",
	rejected: "destructive",
};

export function CourseDetailView<CourseKey extends QueryKey>({
	courseId,
	courseOptions,
	editTo,
	modules,
}: CourseDetailViewProps<CourseKey>) {
	const { data: course, isLoading } = useQuery(courseOptions);
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));

	const unreadCount = unread?.unreadCount ?? 0;

	return (
		<ListCard
			title={
				isLoading ? (
					<Skeleton className="h-7 w-72 max-w-full" />
				) : (
					(course?.title ?? "Course")
				)
			}
			description={
				isLoading ? (
					<Skeleton className="h-4 w-96 max-w-full" />
				) : (
					course?.subtitle
				)
			}
			action={
				<Button asChild>
					<Link to={editTo} params={{ courseId }}>
						<SquarePenIcon />
						Open builder
					</Link>
				</Button>
			}
			meta={
				<div className="flex flex-wrap items-center gap-2">
					{isLoading ? (
						<>
							<Skeleton className="h-5 w-20" />
							<Skeleton className="h-5 w-24" />
						</>
					) : (
						course && (
							<>
								<Badge variant={course.isPublished ? "success" : "neutral"}>
									{course.isPublished ? "Published" : "Draft"}
								</Badge>
								{!course.isPublished && course.status !== "draft" && (
									<Badge variant={STATUS_VARIANT[course.status] ?? "neutral"}>
										{course.status === "pending"
											? "In review"
											: course.status === "reviewed"
												? "Reviewed"
												: "Rejected"}
									</Badge>
								)}
							</>
						)
					)}
				</div>
			}
			scrollBody={false}
		>
			<Tabs
				defaultValue="modules"
				className="flex min-h-0 flex-1 flex-col gap-4 py-2"
			>
				<TabsList className="justify-start">
					<TabsTrigger value="modules">Modules</TabsTrigger>
					<TabsTrigger value="insights">Insights</TabsTrigger>
					<TabsTrigger value="chat" className="gap-1.5">
						Group chat
						{unreadCount > 0 && (
							<span className="badge-info rounded-sm px-1 py-px font-medium text-xs tabular-nums">
								{unreadCount}
							</span>
						)}
					</TabsTrigger>
				</TabsList>

				<TabsContent value="modules" className="flex min-h-0 flex-1 flex-col">
					<ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overscroll-contain">
						<div className="flex min-h-full flex-1 flex-col">{modules}</div>
					</ScrollArea>
				</TabsContent>

				<TabsContent value="insights" className="flex min-h-0 flex-1 flex-col">
					<ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overscroll-contain">
						<div className="flex min-h-full flex-1 flex-col">
							<ModuleMatrix courseId={courseId} bare />
						</div>
					</ScrollArea>
				</TabsContent>

				<TabsContent value="chat" className="flex min-h-0 flex-1 flex-col">
					<div className="flex min-h-80 flex-1 flex-col">
						<CourseChatPanel courseId={courseId} canManage />
					</div>
				</TabsContent>
			</Tabs>
		</ListCard>
	);
}
