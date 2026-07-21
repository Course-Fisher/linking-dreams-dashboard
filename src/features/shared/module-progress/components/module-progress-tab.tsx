"use client";

import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { getModuleProgressSummaryOptions } from "../queries";

export function ModuleProgressTab({ moduleId }: { moduleId: string }) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleProgressSummaryOptions(moduleId),
	);

	if (isLoading) {
		return <LoadingState text="Crunching progress…" />;
	}

	if (isError) {
		return <ErrorState text="Couldn't load progress." reset={refetch} />;
	}

	const students = data?.students ?? [];

	if (!data || students.length === 0) {
		return <EmptyState title="No students enrolled in this live class yet." />;
	}

	return (
		<div className="flex flex-col gap-3">
			<div>
				<h3 className="text-sm font-bold leading-none">Progress</h3>
				<p className="mt-1 text-xs text-muted-foreground">
					{data.completedCount} of {data.totalStudents} students completed
				</p>
			</div>
			<CategoryBarChart
				title="Completion"
				description="Each student's progress for this live class"
				icon={ChartColumnIcon}
				data={students.map((s) => ({
					label: s.student?.name ?? s.studentId,
					value: s.progressPercent,
				}))}
				valueFormat={(n) => `${n}%`}
				aggregate="avg"
				fill
			/>
		</div>
	);
}
