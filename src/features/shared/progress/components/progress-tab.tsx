"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { TrendingUpIcon } from "lucide-react";
import { AsyncListContent } from "#/components/shared/async-list-content";
import { ProgressEmptyArt } from "#/components/shared/course-illustrations";
import { TabCard } from "#/components/shared/tab-card";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import { CardContent } from "#/components/ui/card";
import { Progress } from "#/components/ui/progress";
import { getCourseProgressOverviewOptions } from "#/features/shared/progress/queries";
import type { IStudentProgress } from "#/features/shared/progress/types";

function initials(name: string) {
	return name
		.split(" ")
		.map((part) => part[0])
		.filter(Boolean)
		.slice(0, 2)
		.join("")
		.toUpperCase();
}

function StudentProgressRow({ item }: { item: IStudentProgress }) {
	const isComplete =
		item.status === "completed" || item.progressPercent === 100;

	return (
		<div className="flex items-center gap-3 rounded-lg border p-3">
			<Avatar className="size-9 shrink-0">
				<AvatarFallback>{initials(item.student.name)}</AvatarFallback>
			</Avatar>
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<div className="flex items-center gap-2">
					<span className="truncate text-sm font-medium">
						{item.student.name}
					</span>
					{isComplete && (
						<Badge variant="default" className="shrink-0">
							Completed
						</Badge>
					)}
				</div>
				<div className="flex items-center gap-2">
					<Progress value={item.progressPercent} className="h-2 flex-1" />
					<span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
						{item.progressPercent}%
					</span>
				</div>
				<span className="text-xs text-muted-foreground">
					{item.completedLessons}/{item.totalLessons} lessons
					{item.lastActivityAt
						? ` · active ${formatDistanceToNow(item.lastActivityAt, {
								addSuffix: true,
							})}`
						: " · not started"}
				</span>
			</div>
		</div>
	);
}

export function CourseProgressTab({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(
		getCourseProgressOverviewOptions(courseId),
	);

	return (
		<TabCard
			icon={<TrendingUpIcon className="size-5" />}
			title="Learner Progress"
			description={
				data
					? `${data.totalStudents} learner(s) · ${data.totalLessons} published lesson(s)`
					: "Per-student completion across the course"
			}
		>
			<CardContent className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-5">
				<AsyncListContent
					isLoading={isLoading}
					isEmpty={!data || data.students.length === 0}
					emptyArt={<ProgressEmptyArt />}
					emptyTitle="No learners yet"
					emptyDescription="Progress appears here once students enroll and start learning."
				>
					<div className="grid grid-cols-1 gap-2 md:grid-cols-2">
						{data?.students.map((item) => (
							<StudentProgressRow key={item.enrollmentId} item={item} />
						))}
					</div>
				</AsyncListContent>
			</CardContent>
		</TabCard>
	);
}
