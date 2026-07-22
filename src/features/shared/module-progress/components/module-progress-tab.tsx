"use client";

import { useQuery } from "@tanstack/react-query";
import { UserIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { Badge } from "#/components/ui/badge";
import {
	ProgressEmptyArt,
	ProgressLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { formatRelativeTime } from "#/lib/date";
import { getModuleProgressSummaryOptions } from "../queries";
import type { IModuleProgress } from "../types";

function StatusBadge({ status }: { status: IModuleProgress["status"] }) {
	if (status === "completed")
		return <Badge className="badge-success">Completed</Badge>;
	if (status === "in_progress")
		return <Badge className="badge-warning">In progress</Badge>;
	return <Badge variant="outline">Not started</Badge>;
}

export function ModuleProgressTab({ moduleId }: { moduleId: string }) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleProgressSummaryOptions(moduleId),
	);

	const students = data?.students ?? [];

	if (isLoading) {
		return (
			<LoadingState art={<ProgressLoadingArt />} text="Loading progress…" />
		);
	}

	if (isError) {
		return <ErrorState text="Couldn't load progress." reset={refetch} />;
	}

	if (students.length === 0) {
		return (
			<EmptyState
				art={<ProgressEmptyArt />}
				title="No students enrolled in this live class yet."
			/>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<p className="text-xs text-muted-foreground">
				{data?.completedCount ?? 0} of {data?.totalStudents ?? 0} students
				completed
			</p>
			{students.map((s) => (
				<ModuleItemCard
					key={s.studentId}
					icon={<UserIcon className="size-4 shrink-0" />}
					title={s.student?.name ?? s.studentId}
					badges={<StatusBadge status={s.status} />}
					actions={
						<span className="text-xs font-medium tabular-nums text-muted-foreground">
							{s.progressPercent}%
						</span>
					}
				>
					{s.lastActivityAt
						? `Last active ${formatRelativeTime(s.lastActivityAt)}`
						: "No activity yet"}
				</ModuleItemCard>
			))}
		</div>
	);
}
