"use client";

import { useQuery } from "@tanstack/react-query";
import { ChartColumnIcon } from "lucide-react";
import { StatusBarChart } from "#/components/shared/charts";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { ProgressLoadingArt } from "#/features/shared/courses/components/course-illustrations";
import { usePersona } from "#/features/shared/organization/current-access-context";
import { getModuleProgressSummaryOptions } from "../queries";

export function ModuleProgressTab({
	moduleId,
	cardClassName,
}: {
	moduleId: string;
	cardClassName?: string;
}) {
	const persona = usePersona();
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleProgressSummaryOptions(persona, moduleId),
	);

	if (isLoading) {
		return (
			<LoadingState art={<ProgressLoadingArt />} text="Loading progress…" />
		);
	}

	if (isError) {
		return <ErrorState text="Couldn't load progress." reset={refetch} />;
	}

	const students = data?.students ?? [];
	const completed = data?.completedCount ?? 0;
	const inProgress = students.filter((s) => s.status === "in_progress").length;
	const notStarted = students.filter((s) => s.status === "not_started").length;

	return (
		<StatusBarChart
			className={cardClassName}
			title="Completion"
			description={`${completed} of ${data?.totalStudents ?? 0} students completed`}
			icon={ChartColumnIcon}
			data={[
				{ label: "Completed", value: completed, colorVar: "--success" },
				{ label: "In progress", value: inProgress, colorVar: "--warning" },
				{
					label: "Not started",
					value: notStarted,
					colorVar: "--muted-foreground",
				},
			]}
		/>
	);
}
