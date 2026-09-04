"use client";

import {
	type QueryKey,
	type UseQueryOptions,
	useQuery,
} from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ChartNoAxesColumnIcon, MessagesSquareIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { ScrollArea } from "#/components/ui/scroll-area";
import { Skeleton } from "#/components/ui/skeleton";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "#/components/ui/tooltip";
import { getChatUnreadForCourseOptions } from "#/features/shared/course-chat";
import { ModuleMatrix } from "#/features/shared/course-modules/components/module-matrix";
import type { ICourse } from "#/features/shared/courses/types";

interface CourseDetailViewProps<CourseKey extends QueryKey> {
	courseId: string;
	courseOptions: UseQueryOptions<ICourse, Error, ICourse, CourseKey>;
	chatTo: "/admin/chats" | "/instructor/chats";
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
	chatTo,
	modules,
}: CourseDetailViewProps<CourseKey>) {
	const { data: course, isLoading } = useQuery(courseOptions);
	const { data: unread } = useQuery(getChatUnreadForCourseOptions(courseId));
	const [insightsOpen, setInsightsOpen] = useState(false);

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
				<div className="flex items-center gap-1.5">
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="outline"
								size="icon"
								onClick={() => setInsightsOpen(true)}
								aria-label="Insights"
							>
								<ChartNoAxesColumnIcon />
							</Button>
						</TooltipTrigger>
						<TooltipContent>Insights</TooltipContent>
					</Tooltip>
					<Tooltip>
						<TooltipTrigger asChild>
							<Button
								variant="outline"
								size="icon"
								asChild
								className="relative"
								aria-label="Open chat"
							>
								<Link to={chatTo} search={{ courseId }}>
									<MessagesSquareIcon />
									{unreadCount > 0 && (
										<span className="badge-info absolute -top-1 -right-1 min-w-4 rounded-full px-1 py-px text-center font-medium text-[10px] tabular-nums">
											{unreadCount}
										</span>
									)}
								</Link>
							</Button>
						</TooltipTrigger>
						<TooltipContent>Open chat</TooltipContent>
					</Tooltip>
				</div>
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
			<div className="flex min-h-0 flex-1 flex-col py-2">
				<ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]]:overscroll-contain">
					<div className="flex min-h-full flex-1 flex-col">{modules}</div>
				</ScrollArea>
			</div>

			<Dialog open={insightsOpen} onOpenChange={setInsightsOpen}>
				<DialogContent className="sm:max-w-3xl">
					<DialogHeader>
						<DialogTitle>Insights</DialogTitle>
						<DialogDescription>
							Module completion across enrolled students.
						</DialogDescription>
					</DialogHeader>
					<div className="max-h-[70vh] overflow-auto">
						<ModuleMatrix courseId={courseId} bare />
					</div>
				</DialogContent>
			</Dialog>
		</ListCard>
	);
}
