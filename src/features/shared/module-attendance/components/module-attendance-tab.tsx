"use client";

import { CalendarCheckIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { ModuleAttendanceSummaryTable } from "./attendance-summary-table";
import { MarkAttendanceDialog } from "./mark-attendance-dialog";

export function ModuleAttendanceTab({
	moduleId,
	moduleTitle,
}: {
	moduleId: string;
	moduleTitle: string;
}) {
	const [isMarkOpen, setIsMarkOpen] = useState(false);
	const canMark = useHasPermission("courses", "update");

	return (
		<div className="flex h-full min-h-0 flex-1 flex-col gap-3">
			{canMark && (
				<div className="flex justify-end">
					<Button size="sm" onClick={() => setIsMarkOpen(true)}>
						<CalendarCheckIcon />
						Mark attendance
					</Button>
				</div>
			)}
			<div className="flex min-h-0 flex-1 flex-col">
				<ModuleAttendanceSummaryTable moduleId={moduleId} />
			</div>
			{isMarkOpen && (
				<MarkAttendanceDialog
					moduleId={moduleId}
					moduleTitle={moduleTitle}
					isOpen={isMarkOpen}
					onOpenChange={setIsMarkOpen}
				/>
			)}
		</div>
	);
}
