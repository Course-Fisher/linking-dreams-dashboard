import { describe, expect, it } from "vitest";
import { academicLabel, occupationLabel } from "./profile-labels";

describe("profile labels", () => {
	it("shows the label for a known option", () => {
		expect(academicLabel("plus_two")).toBe("+2 / Class 12");
		expect(occupationLabel("job_seeker")).toBe("Job seeker");
	});

	it("shows older free text as saved", () => {
		expect(academicLabel("BBA 2nd year")).toBe("BBA 2nd year");
	});

	it("keeps empty values empty", () => {
		expect(academicLabel(null)).toBeNull();
		expect(occupationLabel(undefined)).toBeUndefined();
	});
});
