import { describe, expect, it } from "vitest";
import type { ICourseModule } from "./types";
import { nextModuleDefaults } from "./utils";

const NOW = new Date("2026-07-27T12:00:00Z");

const module = (partial: Partial<ICourseModule> = {}): ICourseModule =>
	({
		id: "1",
		courseId: "1",
		title: "Class",
		isPublished: true,
		status: "scheduled",
		type: "regular",
		...partial,
	}) as ICourseModule;

const clock = (iso: string) => {
	const date = new Date(iso);
	return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
};

describe("nextModuleDefaults", () => {
	it("has nothing to carry over from an empty or missing list", () => {
		expect(nextModuleDefaults(undefined)).toBeNull();
		expect(nextModuleDefaults([])).toBeNull();
	});

	it("ignores classes with no start time", () => {
		expect(nextModuleDefaults([module({ startTime: null })])).toBeNull();
	});

	it("ignores offers, a promotional slot has no schedule to copy", () => {
		expect(
			nextModuleDefaults([
				module({ type: "offer", startTime: "2026-07-20T09:00:00Z" }),
			]),
		).toBeNull();
	});

	it("carries the join link over verbatim", () => {
		const result = nextModuleDefaults(
			[
				module({
					startTime: "2026-07-20T09:00:00Z",
					endTime: "2026-07-20T10:00:00Z",
					joinClassUrl: "https://meet.example.com/algebra",
				}),
			],
			NOW,
		);
		expect(result?.joinClassUrl).toBe("https://meet.example.com/algebra");
	});

	it("keeps the time of day and lands one week on", () => {
		const previous = "2026-07-20T09:00:00Z";
		const result = nextModuleDefaults(
			[module({ startTime: previous, endTime: "2026-07-20T10:30:00Z" })],
			new Date("2026-07-21T12:00:00Z"),
		);
		expect(new Date(result?.startTime ?? "").getDay()).toBe(
			new Date(previous).getDay(),
		);
		expect(clock(result?.startTime ?? "")).toBe(clock(previous));
		expect(new Date(result?.startTime ?? "").getTime()).toBe(
			new Date(previous).getTime() + 7 * 24 * 60 * 60 * 1000,
		);
	});

	it("steps past a slot that has already come round", () => {
		const result = nextModuleDefaults(
			[module({ startTime: "2026-07-20T09:00:00Z" })],
			NOW,
		);
		expect(new Date(result?.startTime ?? "").getTime()).toBe(
			new Date("2026-08-03T09:00:00Z").getTime(),
		);
	});

	it("preserves the previous class's duration", () => {
		const result = nextModuleDefaults(
			[
				module({
					startTime: "2026-07-20T09:00:00Z",
					endTime: "2026-07-20T10:30:00Z",
				}),
			],
			NOW,
		);
		const span =
			new Date(result?.endTime ?? "").getTime() -
			new Date(result?.startTime ?? "").getTime();
		expect(span).toBe(90 * 60 * 1000);
	});

	it("defaults to an hour when the previous class had no end time", () => {
		const result = nextModuleDefaults(
			[module({ startTime: "2026-07-20T09:00:00Z", endTime: null })],
			NOW,
		);
		const span =
			new Date(result?.endTime ?? "").getTime() -
			new Date(result?.startTime ?? "").getTime();
		expect(span).toBe(60 * 60 * 1000);
	});

	it("never prefills a date in the past, however stale the series", () => {
		const result = nextModuleDefaults(
			[module({ startTime: "2025-11-10T09:00:00Z" })],
			NOW,
		);
		const start = new Date(result?.startTime ?? "");
		expect(start.getTime()).toBeGreaterThan(NOW.getTime());
		expect(start.getDay()).toBe(new Date("2025-11-10T09:00:00Z").getDay());
		expect(clock(result?.startTime ?? "")).toBe(clock("2025-11-10T09:00:00Z"));
	});

	it("follows the latest class, not the first in the array", () => {
		const result = nextModuleDefaults(
			[
				module({
					id: "1",
					startTime: "2026-07-06T09:00:00Z",
					joinClassUrl: "https://old.example.com",
				}),
				module({
					id: "2",
					startTime: "2026-07-20T18:00:00Z",
					joinClassUrl: "https://current.example.com",
				}),
			],
			NOW,
		);
		expect(result?.joinClassUrl).toBe("https://current.example.com");
		expect(clock(result?.startTime ?? "")).toBe(clock("2026-07-20T18:00:00Z"));
	});

	it("schedules the one after a class that hasn't happened yet", () => {
		const result = nextModuleDefaults(
			[module({ startTime: "2026-08-10T09:00:00Z" })],
			NOW,
		);
		expect(new Date(result?.startTime ?? "").getTime()).toBe(
			new Date("2026-08-17T09:00:00Z").getTime(),
		);
	});
});
