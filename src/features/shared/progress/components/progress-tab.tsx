"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { LoadingState } from "#/components/shared/loading-state";
import { Avatar, AvatarFallback } from "#/components/ui/avatar";
import { Badge } from "#/components/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "#/components/ui/empty";
import { Progress } from "#/components/ui/progress";
import { ScrollArea } from "#/components/ui/scroll-area";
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
		<Card className="min-h-0 flex-1">
			<CardHeader>
				<CardTitle>Learner Progress</CardTitle>
				<CardDescription>
					{data
						? `${data.totalStudents} learner(s) · ${data.totalLessons} published lesson(s)`
						: "Per-student completion across the course"}
				</CardDescription>
			</CardHeader>
			<CardContent className="min-h-0 flex-1 flex flex-col overflow-hidden p-0">
				<ScrollArea className="min-h-0 flex-1 px-4">
					{isLoading ? (
						<LoadingState />
					) : !data || data.students.length === 0 ? (
						<Empty>
							<EmptyHeader>
								<EmptyTitle>No learners yet</EmptyTitle>
								<EmptyDescription>
									Progress appears here once students enroll and start learning.
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<div className="grid grid-cols-1 gap-2 pb-4 md:grid-cols-2">
							{data.students.map((item) => (
								<StudentProgressRow key={item.enrollmentId} item={item} />
							))}
						</div>
					)}
				</ScrollArea>
			</CardContent>
		</Card>
	);
}
