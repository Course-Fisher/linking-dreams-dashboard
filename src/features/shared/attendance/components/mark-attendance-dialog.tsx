"use client";

import { useQuery } from "@tanstack/react-query";
import { ViewDialog } from "#/components/shared/dialog/view-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import {
	RosterLoadingArt,
	StudentsEmptyArt,
} from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { getSessionRosterOptions } from "#/features/shared/attendance/queries";

interface MarkAttendanceDialogProps {
	sessionId: string;
	sessionTitle: string;
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

/**
 * Attendance is marked by students themselves from the mobile app, so this
 * is a read-only roster: present students are highlighted, everyone else
 * (absent/not yet marked) is shown dimmed.
 */
export function MarkAttendanceDialog({
	sessionId,
	sessionTitle,
	isOpen,
	onOpenChange,
}: MarkAttendanceDialogProps) {
	const { data, isLoading } = useQuery(getSessionRosterOptions(sessionId));

	return (
		<ViewDialog
			title="Attendance"
			description={sessionTitle}
			open={isOpen}
			onOpenChange={onOpenChange}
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
					{data.map((student) => {
						const isPresent = student.status === "present";
						return (
							<div
								key={student.studentId}
								className={
									isPresent
										? "flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-primary/[0.06] p-2.5"
										: "flex items-center justify-between gap-3 rounded-lg border p-2.5 opacity-50"
								}
							>
								<div className="flex min-w-0 flex-col">
									<span className="truncate text-sm font-medium">
										{student.name}
									</span>
									<span className="truncate text-xs text-muted-foreground">
										{student.email}
									</span>
								</div>
								{isPresent && (
									<span className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
										Present
									</span>
								)}
							</div>
						);
					})}
				</div>
			)}
		</ViewDialog>
	);
}
