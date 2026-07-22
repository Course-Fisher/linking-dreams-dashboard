"use client";

import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import {
	SessionsEmptyArt,
	SessionsLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { getModuleRosterOptions } from "../queries";

export function ModuleAttendanceSummaryTable({
	moduleId,
}: {
	moduleId: string;
}) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleRosterOptions(moduleId),
	);
	const rows = data ?? [];

	if (isLoading) {
		return (
			<LoadingState art={<SessionsLoadingArt />} text="Crunching attendance…" />
		);
	}

	if (isError) {
		return (
			<ErrorState
				text="Couldn't load the attendance summary."
				reset={refetch}
			/>
		);
	}

	if (rows.length === 0) {
		return (
			<EmptyState
				art={<SessionsEmptyArt />}
				title="No students enrolled in this live class yet."
			/>
		);
	}

	return (
		<CategoryBarChart
			title="Attendance"
			description="Each student's attendance status for this live class"
			icon={ChartColumnIcon}
			data={rows.map((row) => ({
				label: row.name,
				value: row.status === "present" ? 100 : row.status === "late" ? 50 : 0,
			}))}
			valueFormat={(n) =>
				n === 100 ? "Present" : n === 50 ? "Late" : "Absent"
			}
			aggregate="avg"
			fill
		/>
	);
}
