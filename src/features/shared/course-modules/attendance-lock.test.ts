import { describe, expect, it } from "vitest";
import { isAttendanceLocked } from "./utils";

describe("isAttendanceLocked", () => {
	it("locks a completed class for instructors", () => {
		expect(isAttendanceLocked("instructor", "completed")).toBe(true);
		expect(isAttendanceLocked("instructor", "cancelled")).toBe(true);
	});

	it("keeps running classes and admins editable", () => {
		expect(isAttendanceLocked("instructor", "live")).toBe(false);
		expect(isAttendanceLocked("admin", "completed")).toBe(false);
	});
});
