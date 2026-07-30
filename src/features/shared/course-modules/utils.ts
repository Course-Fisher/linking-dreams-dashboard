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

export function formatModuleLiveWindow(
	module: Pick<ICourseModule, "liveStartedAt" | "liveEndedAt">,
): string | null {
	if (!module.liveStartedAt) return null;
	const start = formatDateTime(module.liveStartedAt);
	if (!module.liveEndedAt) return `Started ${start}`;

	const sameDay =
		new Date(module.liveStartedAt).toDateString() ===
		new Date(module.liveEndedAt).toDateString();

	return sameDay
		? `Ran ${start} - ${formatTime(module.liveEndedAt)}`
		: `Ran ${start} - ${formatDateTime(module.liveEndedAt)}`;
}

export interface ModuleLifecycleAction {
	label: "Start class" | "End class";
	next: "live" | "completed";
}

export function moduleLifecycleAction(
	module: Pick<ICourseModule, "status" | "isPublished">,
): ModuleLifecycleAction | null {
	if (!module.isPublished) return null;
	if (module.status === "draft" || module.status === "scheduled") {
		return { label: "Start class", next: "live" };
	}
	if (module.status === "live") {
		return { label: "End class", next: "completed" };
	}
	return null;
}
