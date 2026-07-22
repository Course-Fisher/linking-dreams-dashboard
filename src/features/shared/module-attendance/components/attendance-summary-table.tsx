"use client";

import { useQuery } from "@tanstack/react-query";
import { UserIcon } from "lucide-react";
import { EmptyState } from "#/components/shared/empty-state";
import { ErrorState } from "#/components/shared/error-state";
import { LoadingState } from "#/components/shared/loading-state";
import { ModuleItemCard } from "#/components/shared/module-item-card";
import { Badge } from "#/components/ui/badge";
import { ToggleGroup, ToggleGroupItem } from "#/components/ui/toggle-group";
import {
	SessionsEmptyArt,
	SessionsLoadingArt,
} from "#/features/shared/courses/components/course-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { useMarkModuleAttendance } from "../mutations";
import { getModuleRosterOptions } from "../queries";
import type { ModuleAttendanceStatus } from "../types";

const STATUS_OPTIONS: { value: ModuleAttendanceStatus; label: string }[] = [
	{ value: "present", label: "Present" },
	{ value: "late", label: "Late" },
	{ value: "absent", label: "Absent" },
];

function StatusBadge({ status }: { status: ModuleAttendanceStatus | null }) {
	if (status === "present")
		return <Badge className="badge-success">Present</Badge>;
	if (status === "late") return <Badge className="badge-warning">Late</Badge>;
	if (status === "absent") return <Badge variant="destructive">Absent</Badge>;
	return <Badge variant="outline">Not marked</Badge>;
}

export function ModuleAttendanceSummaryTable({
	moduleId,
}: {
	moduleId: string;
}) {
	const { data, isLoading, isError, refetch } = useQuery(
		getModuleRosterOptions(moduleId),
	);
	const canMark = useHasPermission("courses", "update");
	const markMutation = useMarkModuleAttendance(moduleId);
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
		<div className="flex flex-col gap-3">
			{rows.map((student) => (
				<ModuleItemCard
					key={student.studentId}
					icon={<UserIcon className="size-4 shrink-0" />}
					title={student.name}
					badges={<StatusBadge status={student.status} />}
					actions={
						canMark ? (
							<ToggleGroup
								type="single"
								variant="outline"
								size="sm"
								value={student.status ?? ""}
								disabled={markMutation.isPending}
								onValueChange={(value) => {
									if (!value) return;
									markMutation.mutate({
										studentId: student.studentId,
										status: value as ModuleAttendanceStatus,
									});
								}}
							>
								{STATUS_OPTIONS.map((option) => (
									<ToggleGroupItem key={option.value} value={option.value}>
										{option.label}
									</ToggleGroupItem>
								))}
							</ToggleGroup>
						) : (
							<span className="text-xs text-muted-foreground">View only</span>
						)
					}
				>
					{student.email}
				</ModuleItemCard>
			))}
		</div>
	);
}
