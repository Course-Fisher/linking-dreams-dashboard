"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import {
	RosterLoadingArt,
	StudentsEmptyArt,
} from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import { FieldLabel } from "#/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { Spinner } from "#/components/ui/spinner";
import { useMarkAttendance } from "#/features/shared/attendance/mutations";
import { getSessionRosterOptions } from "#/features/shared/attendance/queries";
import type { AttendanceStatus } from "#/features/shared/attendance/types";

const STATUS_OPTIONS: { label: string; value: AttendanceStatus }[] = [
	{ label: "Present", value: "present" },
	{ label: "Absent", value: "absent" },
	{ label: "Late", value: "late" },
];

interface MarkAttendanceDialogProps {
	sessionId: string;
	sessionTitle: string;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function MarkAttendanceDialog({
	sessionId,
	sessionTitle,
	isOpen,
	onOpenChange,
}: MarkAttendanceDialogProps) {
	const { data, isLoading } = useQuery(getSessionRosterOptions(sessionId));
	const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>(
		{},
	);
	const markMutation = useMarkAttendance(sessionId);

	useEffect(() => {
		if (data) {
			setStatuses(Object.fromEntries(data.map((r) => [r.studentId, r.status])));
		}
	}, [data]);

	function handleSave() {
		markMutation.mutate(
			Object.entries(statuses).map(([studentId, status]) => ({
				studentId,
				status,
			})),
		);
	}

	return (
		<ViewDialog
			title="Mark attendance"
			description={sessionTitle}
			open={isOpen}
			onOpenChange={onOpenChange}
			footer={
				<Button
					onClick={handleSave}
					disabled={markMutation.isPending || isLoading || !data?.length}
				>
					{markMutation.isPending && <Spinner />}
					Save attendance
				</Button>
			}
		>
			{isLoading ? (
				<LoadingState art={<RosterLoadingArt />} text="Loading roster…" />
			) : !data || data.length === 0 ? (
				<EmptyState
					art={<StudentsEmptyArt />}
					title="No students enrolled in this course yet."
				/>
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
							<RadioGroup
								value={statuses[student.studentId] ?? "absent"}
								onValueChange={(value) =>
									setStatuses((prev) => ({
										...prev,
										[student.studentId]: value as AttendanceStatus,
									}))
								}
								className="flex w-auto shrink-0 items-center gap-1.5"
							>
								{STATUS_OPTIONS.map((option) => (
									<FieldLabel
										key={option.value}
										htmlFor={`${student.studentId}-${option.value}`}
										className="cursor-pointer rounded-full border px-2.5 py-1 text-xs font-medium has-data-checked:border-primary has-data-checked:bg-primary has-data-checked:text-primary-foreground"
									>
										<RadioGroupItem
											value={option.value}
											id={`${student.studentId}-${option.value}`}
											className="sr-only"
										/>
										{option.label}
									</FieldLabel>
								))}
							</RadioGroup>
						</div>
					))}
				</div>
			)}
		</ViewDialog>
	);
}
