import { describe, expect, it } from "vitest";
import { formatCourseDuration } from "./constants";

describe("formatCourseDuration", () => {
	it("formats working hours", () => {
		expect(formatCourseDuration(40, "hours")).toBe("40 working hours");
		expect(formatCourseDuration(1, "hours")).toBe("1 working hour");
	});

	it("keeps the other units", () => {
		expect(formatCourseDuration(3, "weeks")).toBe("3 weeks");
	});
});
