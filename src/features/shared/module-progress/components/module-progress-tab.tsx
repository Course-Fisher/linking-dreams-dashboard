"use client";

import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { CategoryBarChart } from "#/components/shared/charts";
import { ErrorState } from "#/components/shared/error-state";
import { InlineSection } from "#/components/shared/inline-section";
import { getModuleProgressSummaryOptions } from "../queries";

export function ModuleProgressTab({ moduleId }: { moduleId: string }) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleProgressSummaryOptions(moduleId),
	);

	const students = data?.students ?? [];

	return (
		<InlineSection
			title="Progress"
			description={
				data
					? `${data.completedCount} of ${data.totalStudents} students completed`
					: "Completion across this live class."
			}
			isLoading={isLoading}
			isEmpty={!isError && students.length === 0}
		>
			{isError ? (
				<ErrorState text="Couldn't load progress." reset={refetch} />
			) : (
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
			)}
		</InlineSection>
	);
}
