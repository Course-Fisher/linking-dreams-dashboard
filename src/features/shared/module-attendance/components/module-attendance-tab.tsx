"use client";

import { ModuleAttendanceSummaryTable } from "./attendance-summary-table";

export function ModuleAttendanceTab({ moduleId }: { moduleId: string }) {
	return (
		<div className="flex h-full min-h-0 flex-1 flex-col">
			<ModuleAttendanceSummaryTable moduleId={moduleId} />
		</div>
	);
}
