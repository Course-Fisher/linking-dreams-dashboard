"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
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
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-lg">
				<DialogHeader>
					<DialogTitle>Mark attendance</DialogTitle>
					<DialogDescription>{sessionTitle}</DialogDescription>
				</DialogHeader>

				{isLoading ? (
					<div className="flex justify-center py-8">
						<Spinner />
					</div>
				) : !data || data.length === 0 ? (
					<p className="py-8 text-center text-sm text-muted-foreground">
						No students enrolled in this course yet.
					</p>
				) : (
					<div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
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
								<Select
									value={statuses[student.studentId] ?? "absent"}
									onValueChange={(value) =>
										setStatuses((prev) => ({
											...prev,
											[student.studentId]: value as AttendanceStatus,
										}))
									}
								>
									<SelectTrigger className="w-32 shrink-0">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{STATUS_OPTIONS.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						))}
					</div>
				)}

				<DialogFooter>
					<Button
						onClick={handleSave}
						disabled={markMutation.isPending || isLoading}
					>
						{markMutation.isPending && <Spinner />}
						Save attendance
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
