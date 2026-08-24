"use client";

import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";
import { EmptyState } from "#/components/shared/empty-state";
import {
	DashboardLoadingArt,
	ProgressEmptyArt,
} from "#/components/shared/empty-state-art";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { getCourseAttendanceSummaryOptions } from "#/features/shared/attendance/queries";
import { SessionsErrorArt } from "#/features/shared/courses/components/course-illustrations";
import { usePersona } from "#/features/shared/organization/current-access-context";

export function AttendanceSummaryTable({ courseId }: { courseId: string }) {
	const persona = usePersona();
	const { data, isLoading, isError, refetch } = useQuery(
		getCourseAttendanceSummaryOptions(persona, courseId),
	);
	const rows = data ?? [];

	if (isLoading) {
		return (
			<LoadingState
				art={<DashboardLoadingArt />}
				text="Crunching attendance…"
			/>
		);
	}

	if (isError) {
		return (
			<ErrorState
				art={<SessionsErrorArt />}
				text="Couldn't load the attendance summary."
				reset={refetch}
			/>
		);
	}

	if (rows.length === 0) {
		return (
			<EmptyState
				art={<ProgressEmptyArt />}
				title="No attendance data yet, mark a session to see the breakdown here."
			/>
		);
	}

	return (
		<CategoryBarChart
			title="Attendance rate"
			description="Each student's attendance % across all sessions"
			icon={ChartColumnIcon}
			data={rows.map((row) => ({ label: row.name, value: row.percentage }))}
			valueFormat={(n) => `${n}%`}
			aggregate="avg"
			fill
		/>
	);
}
