import { formatISO } from "date-fns";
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

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DEFAULT_DURATION_MS = 60 * 60 * 1000;

export interface ModuleDefaults {
	joinClassUrl: string;
	startTime: string;
	endTime: string;
}

export function nextModuleDefaults(
	modules: ICourseModule[] | undefined,
	now: Date = new Date(),
): ModuleDefaults | null {
	const scheduled = (modules ?? []).filter(
		(module) => module.type !== "offer" && !!module.startTime,
	);
	if (scheduled.length === 0) return null;

	const latest = scheduled.reduce((newest, module) =>
		new Date(module.startTime as string) > new Date(newest.startTime as string)
			? module
			: newest,
	);

	const previousStart = new Date(latest.startTime as string);
	if (Number.isNaN(previousStart.getTime())) return null;

	const duration = latest.endTime
		? Math.max(
				new Date(latest.endTime).getTime() - previousStart.getTime(),
				DEFAULT_DURATION_MS,
			)
		: DEFAULT_DURATION_MS;

	let start = new Date(previousStart.getTime() + WEEK_MS);
	while (start <= now) start = new Date(start.getTime() + WEEK_MS);

	return {
		joinClassUrl: latest.joinClassUrl ?? "",
		startTime: formatISO(start),
		endTime: formatISO(new Date(start.getTime() + duration)),
	};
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
