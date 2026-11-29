import { describe, expect, it } from "vitest";
import { classesToShift } from "./utils";

const item = (
	liveStartedAt: string | null,
	status = "upcoming",
	type = "regular",
) => ({ liveStartedAt, status, type }) as never;

describe("classesToShift", () => {
	it("counts upcoming classes on or after the Nepal day", () => {
		const modules = [
			item("2026-11-16T13:15:00.000Z", "completed"),
			item("2026-11-17T13:15:00.000Z"),
			item("2026-11-18T13:15:00.000Z"),
			item(null),
			item("2026-11-19T13:15:00.000Z", "upcoming", "payment"),
		];
		expect(classesToShift(modules, "2026-11-17")).toBe(2);
	});

	it("is zero without a day", () => {
		expect(classesToShift([item("2026-11-17T13:15:00.000Z")], "")).toBe(0);
	});
});
