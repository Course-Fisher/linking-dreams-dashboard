import { describe, expect, it } from "vitest";
import { classClock, classDay, classInstant } from "./class-time";

describe("classInstant", () => {
	it("pins the class hour to Nepal time", () => {
		const instant = classInstant("2026-11-26", "19:45:00");

		expect(instant).toBe("2026-11-26T19:45:00+05:45");
		expect(new Date(instant).toISOString()).toBe("2026-11-26T14:00:00.000Z");
	});

	it("does not depend on the browser timezone", () => {
		const start = new Date(classInstant("2026-11-26", "19:45:00")).getTime();
		const end = new Date(classInstant("2026-11-26", "20:55:00")).getTime();

		expect((end - start) / 60000).toBe(70);
	});

	it("accepts hours without seconds", () => {
		expect(classInstant("2026-11-26", "9:05")).toBe(
			"2026-11-26T09:05:00+05:45",
		);
	});
});

describe("classDay", () => {
	it("returns the Nepal calendar day of an instant", () => {
		expect(classDay("2026-11-26T18:30:00.000Z")).toBe("2026-11-27");
		expect(classDay("2026-11-26T14:00:00.000Z")).toBe("2026-11-26");
	});
});

describe("classClock", () => {
	it("formats a class hour for display", () => {
		expect(classClock("19:00:00")).toBe("7:00 PM");
		expect(classClock("09:30")).toBe("9:30 AM");
		expect(classClock(null)).toBeNull();
	});
});
