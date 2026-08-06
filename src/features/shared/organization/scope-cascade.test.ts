import { describe, expect, it } from "vitest";
import {
	applyCategories,
	applyCourses,
	applyInstructors,
	EMPTY_SCOPE,
	isNarrowed,
} from "./scope-cascade";
import type { IRoleScope } from "./types";

const scope = (partial: Partial<IRoleScope> = {}): IRoleScope => ({
	...EMPTY_SCOPE,
	...partial,
});

describe("isNarrowed", () => {
	it("is false for null, undefined and an empty scope", () => {
		expect(isNarrowed(null)).toBe(false);
		expect(isNarrowed(undefined)).toBe(false);
		expect(isNarrowed(EMPTY_SCOPE)).toBe(false);
	});

	it("is true if any single level has a selection", () => {
		expect(isNarrowed(scope({ categoryIds: [1] }))).toBe(true);
		expect(isNarrowed(scope({ instructorIds: ["u_1"] }))).toBe(true);
		expect(isNarrowed(scope({ courseIds: [7] }))).toBe(true);
	});
});

describe("applyCategories", () => {
	const narrowed = scope({
		categoryIds: [1, 2],
		instructorIds: ["u_ram"],
		courseIds: [7],
	});

	it("keeps the lower levels when widening", () => {
		expect(applyCategories(narrowed, [1, 2, 3])).toEqual({
			categoryIds: [1, 2, 3],
			instructorIds: ["u_ram"],
			courseIds: [7],
		});
	});

	it("clears the lower levels when narrowing", () => {
		expect(applyCategories(narrowed, [1])).toEqual({
			categoryIds: [1],
			instructorIds: [],
			courseIds: [],
		});
	});

	it("clears the lower levels when swapping one category for another", () => {
		expect(applyCategories(narrowed, [1, 3])).toEqual({
			categoryIds: [1, 3],
			instructorIds: [],
			courseIds: [],
		});
	});

	it("treats clearing every category as a narrowing", () => {
		expect(applyCategories(narrowed, [])).toEqual(EMPTY_SCOPE);
	});

	it("is a no-op on an unchanged selection", () => {
		expect(applyCategories(narrowed, [1, 2])).toEqual(narrowed);
	});
});

describe("applyInstructors", () => {
	const narrowed = scope({
		categoryIds: [1],
		instructorIds: ["u_ram", "u_sita"],
		courseIds: [7],
	});

	it("leaves categories alone, they are the level above", () => {
		expect(applyInstructors(narrowed, ["u_ram"]).categoryIds).toEqual([1]);
	});

	it("clears courses when narrowing", () => {
		expect(applyInstructors(narrowed, ["u_ram"]).courseIds).toEqual([]);
	});

	it("keeps courses when widening", () => {
		expect(
			applyInstructors(narrowed, ["u_ram", "u_sita", "u_hari"]).courseIds,
		).toEqual([7]);
	});
});

describe("applyCourses", () => {
	it("never clears anything, courses are the leaf level", () => {
		const narrowed = scope({
			categoryIds: [1],
			instructorIds: ["u_ram"],
			courseIds: [7, 8],
		});
		expect(applyCourses(narrowed, [7])).toEqual({
			categoryIds: [1],
			instructorIds: ["u_ram"],
			courseIds: [7],
		});
	});
});
