import {
	type ICourseModule,
	isSlotType,
} from "#/features/shared/course-modules/types";
import { formatDateTime, formatTime } from "#/lib/date";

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
	module: Pick<ICourseModule, "status" | "isPublished" | "type">,
): ModuleLifecycleAction | null {
	if (isSlotType(module.type)) return null;
	if (!module.isPublished) return null;
	if (
		module.status === "draft" ||
		module.status === "upcoming" ||
		module.status === "scheduled"
	) {
		return { label: "Start class", next: "live" };
	}
	if (module.status === "live") {
		return { label: "End class", next: "completed" };
	}
	return null;
}
