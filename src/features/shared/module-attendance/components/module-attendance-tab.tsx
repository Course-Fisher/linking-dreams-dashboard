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
		<div className="flex flex-col gap-3">
			{canMark && (
				<div className="flex justify-end">
					<Button size="sm" onClick={() => setIsMarkOpen(true)}>
						<CalendarCheckIcon />
						Mark attendance
					</Button>
				</div>
			)}
			<ModuleAttendanceSummaryTable moduleId={moduleId} />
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
