// Class hours are Nepal wall-clock time, whatever timezone the editor's browser is in.
export const COURSE_TIME_ZONE = "Asia/Kathmandu";
const COURSE_UTC_OFFSET = "+05:45";

export function classInstant(day: string, hour: string): string {
	const [h = "00", m = "00", s = "00"] = hour.split(":");
	return `${day}T${h.padStart(2, "0")}:${m.padStart(2, "0")}:${s.padStart(2, "0")}${COURSE_UTC_OFFSET}`;
}

export function classDay(instant: string): string {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone: COURSE_TIME_ZONE,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(new Date(instant));
}
