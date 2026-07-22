"use client";

import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import {
	ProgressEmptyArt,
	ProgressLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { getModuleProgressSummaryOptions } from "../queries";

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
		<CategoryBarChart
			title="Completion"
			description={`${data?.completedCount ?? 0} of ${data?.totalStudents ?? 0} students completed`}
			icon={ChartColumnIcon}
			data={students.map((s) => ({
				label: s.student?.name ?? s.studentId,
				value: s.progressPercent,
			}))}
			valueFormat={(n) => `${n}%`}
			aggregate="avg"
			fill
		/>
	);
}
