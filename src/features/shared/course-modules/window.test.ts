import { describe, expect, it } from "vitest";
import { buildModuleSchema } from "#/features/shared/course-modules/schema";

const course = { startTime: "2026-08-27", endTime: "2026-10-01" };

const base = {
	title: "Class 12",
	type: "regular" as const,
	status: "upcoming",
	description: "x",
	joinClassUrl: "",
	recordedClassUrl: "",
	locationName: "",
	reportingTime: "",
	liveStartedAt: "2026-11-10T10:00:00+05:45",
	liveEndedAt: "2026-11-10T12:00:00+05:45",
	cancellationReason: "",
	shiftFollowingClasses: false,
	isPublished: false,
	offerData: undefined,
};

function check(schema: ReturnType<typeof buildModuleSchema>, date: string) {
	const res = schema.safeParse({ ...base, date });
	if (res.success) return null;
	const other = res.error.issues.filter((i) => i.path.join(".") !== "date");
	if (other.length > 0) {
		throw new Error(
			`fixture invalid: ${other.map((i) => `${i.path.join(".")}: ${i.message}`).join(" | ")}`,
		);
	}
	const issue = res.error.issues.find((i) => i.path.join(".") === "date");
	return issue?.message ?? null;
}

describe("module date vs course window", () => {
	it("allows an unchanged out-of-window date (editing title only)", () => {
		const schema = buildModuleSchema(course, "2026-11-10");
		expect(check(schema, "2026-11-10")).toBeNull();
	});

	it("still rejects a newly picked date after the course ends", () => {
		const schema = buildModuleSchema(course, "2026-11-10");
		expect(check(schema, "2026-12-01")).toBe(
			"This day falls after the course ends",
		);
	});

	it("still rejects a newly picked date before the course starts", () => {
		const schema = buildModuleSchema(course, "2026-11-10");
		expect(check(schema, "2026-08-01")).toBe(
			"This day falls before the course starts",
		);
	});

	it("rejects an out-of-window date when creating (no saved date)", () => {
		const schema = buildModuleSchema(course, undefined);
		expect(check(schema, "2026-11-10")).toBe(
			"This day falls after the course ends",
		);
	});

	it("accepts an in-window date either way", () => {
		expect(
			check(buildModuleSchema(course, undefined), "2026-09-15"),
		).toBeNull();
		expect(
			check(buildModuleSchema(course, "2026-11-10"), "2026-09-15"),
		).toBeNull();
	});

	it("is unaffected when the course has no window", () => {
		expect(
			check(buildModuleSchema(undefined, undefined), "2030-01-01"),
		).toBeNull();
	});
});
