"use client";

import { useQuery } from "@tanstack/react-query";
import { Empty, EmptyDescription, EmptyTitle } from "#/components/ui/empty";
import { Progress } from "#/components/ui/progress";
import { getCourseAttendanceSummaryOptions } from "#/features/shared/attendance/queries";

export function AttendanceSummaryTable({ courseId }: { courseId: string }) {
	const { data, isLoading } = useQuery(
		getCourseAttendanceSummaryOptions(courseId),
	);
	const rows = data ?? [];

	if (isLoading) {
		return (
			<div className="py-6 text-center text-sm text-muted-foreground">
				Loading…
			</div>
		);
	}

	if (rows.length === 0) {
		return (
			<Empty>
				<EmptyTitle>No attendance data</EmptyTitle>
				<EmptyDescription>
					Schedule sessions and mark attendance to see a summary here.
				</EmptyDescription>
			</Empty>
		);
	}

	return (
		<div className="flex flex-col gap-2">
			{rows.map((row) => (
				<div
					key={row.studentId}
					className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5"
				>
					<div className="flex min-w-0 flex-1 flex-col gap-0.5">
						<span className="truncate text-sm font-medium">{row.name}</span>
						<span className="truncate text-xs text-muted-foreground">
							{row.present} present · {row.late} late · {row.absent} absent ·{" "}
							{row.total} sessions
						</span>
					</div>
					<div className="flex w-32 shrink-0 items-center gap-2">
						<Progress value={row.percentage} className="h-2 flex-1" />
						<span className="w-10 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
							{row.percentage}%
						</span>
					</div>
				</div>
			))}
		</div>
	);
}
