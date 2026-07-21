import type { ICourseModule } from "#/features/shared/course-modules/types";
import { formatDateTime, formatTime } from "#/lib/date";

export function formatModuleSchedule(
	module: Pick<ICourseModule, "startTime" | "endTime">,
): string | null {
	if (!module.startTime) return null;
	const start = formatDateTime(module.startTime);
	if (!module.endTime) return start;

	const sameDay =
		new Date(module.startTime).toDateString() ===
		new Date(module.endTime).toDateString();

	return sameDay
		? `${start} - ${formatTime(module.endTime)}`
		: `${start} - ${formatDateTime(module.endTime)}`;
}
