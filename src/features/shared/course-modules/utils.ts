import type { ICourseModule } from "#/features/shared/course-modules/types";
import { formatDateTime, formatTime } from "#/lib/date";

export function formatModuleSchedule(
	module: Pick<ICourseModule, "liveStartedAt" | "liveEndedAt">,
): string | null {
	if (!module.liveStartedAt) return null;
	const start = formatDateTime(module.liveStartedAt);
	if (!module.liveEndedAt) return start;

	const sameDay =
		new Date(module.liveStartedAt).toDateString() ===
		new Date(module.liveEndedAt).toDateString();

	return sameDay
		? `${start} - ${formatTime(module.liveEndedAt)}`
		: `${start} - ${formatDateTime(module.liveEndedAt)}`;
}

export interface ModuleDefaults {
	joinClassUrl: string;
}

export function nextModuleDefaults(
	modules: ICourseModule[] | undefined,
): ModuleDefaults | null {
	const classes = (modules ?? []).filter(
		(module) => module.type !== "offer" && !!module.joinClassUrl,
	);
	if (classes.length === 0) return null;

	const latest = classes.reduce((newest, module) =>
		new Date(module.createdAt) > new Date(newest.createdAt) ? module : newest,
	);

	return { joinClassUrl: latest.joinClassUrl ?? "" };
}

export interface ModuleLifecycleAction {
	label: "Start class" | "End class";
	next: "live" | "completed";
}

export function moduleLifecycleAction(
	module: Pick<ICourseModule, "status" | "isPublished" | "type">,
): ModuleLifecycleAction | null {
	if (module.type === "offer") return null;
	if (!module.isPublished) return null;
	if (module.status === "draft" || module.status === "scheduled") {
		return { label: "Start class", next: "live" };
	}
	if (module.status === "live") {
		return { label: "End class", next: "completed" };
	}
	return null;
}
