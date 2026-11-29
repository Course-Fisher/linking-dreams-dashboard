import { TZDate, tz } from "@date-fns/tz";
import { format } from "date-fns";

// Class hours are Nepal wall-clock time, whatever timezone the editor's browser is in.
export const COURSE_TIME_ZONE = "Asia/Kathmandu";

const inCourseZone = tz(COURSE_TIME_ZONE);

export function classInstant(day: string, hour: string): string {
	const [year, month, date] = day.split("-").map(Number);
	const [h = 0, m = 0, s = 0] = hour.split(":").map(Number);
	const at = new TZDate(year, month - 1, date, h, m, s, COURSE_TIME_ZONE);
	return format(at, "yyyy-MM-dd'T'HH:mm:ssXXX", { in: inCourseZone });
}

export function classDay(instant: string): string {
	return format(new Date(instant), "yyyy-MM-dd", { in: inCourseZone });
}

export function classClock(hour: string | null | undefined): string | null {
	if (!hour) return null;
	return format(new Date(classInstant("2026-01-01", hour)), "h:mm a", {
		in: inCourseZone,
	});
}
