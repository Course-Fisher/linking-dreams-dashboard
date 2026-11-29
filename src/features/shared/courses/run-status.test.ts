import { describe, expect, it } from "vitest";
import { courseRunStatus } from "./run-status";

const now = new Date("2026-11-29T06:00:00.000Z");

describe("courseRunStatus", () => {
	it("is upcoming before the start date", () => {
		expect(
			courseRunStatus(
				{ startTime: "2026-12-01T00:00:00Z", endTime: "2027-01-01T00:00:00Z" },
				now,
			),
		).toBe("upcoming");
	});

	it("is live between start and end", () => {
		expect(
			courseRunStatus(
				{ startTime: "2026-11-01T00:00:00Z", endTime: "2027-01-01T00:00:00Z" },
				now,
			),
		).toBe("live");
	});

	it("is completed after the end date", () => {
		expect(
			courseRunStatus(
				{ startTime: "2026-10-01T00:00:00Z", endTime: "2026-11-01T00:00:00Z" },
				now,
			),
		).toBe("completed");
	});

	it("treats a course without dates as upcoming", () => {
		expect(courseRunStatus({}, now)).toBe("upcoming");
	});
});
