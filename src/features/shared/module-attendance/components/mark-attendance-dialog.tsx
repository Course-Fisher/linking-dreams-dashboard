"use client";

import { useQuery } from "@tanstack/react-query";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { useMarkModuleAttendance } from "../mutations";
import { getModuleRosterOptions } from "../queries";
import type { ModuleAttendanceStatus } from "../types";

const STATUS_OPTIONS: { value: ModuleAttendanceStatus; label: string }[] = [
	{ value: "present", label: "Present" },
	{ value: "late", label: "Late" },
	{ value: "absent", label: "Absent" },
];

interface MarkAttendanceDialogProps {
	moduleId: string;
	moduleTitle: string;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function MarkAttendanceDialog({
	moduleId,
	moduleTitle,
	isOpen,
	onOpenChange,
}: MarkAttendanceDialogProps) {
	const { data, isLoading } = useQuery(getModuleRosterOptions(moduleId));
	const markMutation = useMarkModuleAttendance(moduleId);

	return (
		<ViewDialog
			title="Attendance"
			description={moduleTitle}
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			{isLoading ? (
				<LoadingState text="Loading roster…" />
			) : !data || data.length === 0 ? (
				<EmptyState title="No students enrolled in this course yet." />
			) : (
				<div className="flex flex-col gap-2">
					{data.map((student) => (
						<div
							key={student.studentId}
							className="flex items-center justify-between gap-3 rounded-lg border p-2.5"
						>
							<div className="flex min-w-0 flex-col">
								<span className="truncate text-sm font-medium">
									{student.name}
								</span>
								<span className="truncate text-xs text-muted-foreground">
									{student.email}
								</span>
							</div>
							<div className="flex shrink-0 gap-1">
								{STATUS_OPTIONS.map((option) => (
									<Button
										key={option.value}
										size="sm"
										variant={
											student.status === option.value ? "default" : "outline"
										}
										disabled={markMutation.isPending}
										onClick={() =>
											markMutation.mutate({
												studentId: student.studentId,
												status: option.value,
											})
										}
									>
										{option.label}
									</Button>
								))}
							</div>
						</div>
					))}
				</div>
			)}
		</ViewDialog>
	);
}
