// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { IEnrollment } from "../types";
import { enrollmentColumnsFor } from "./columns";

const base: IEnrollment = {
	id: "1",
	status: "active",
	accessType: "partial",
	pricePaid: "0.00",
	totalPaid: "0.00",
	attendance: { present: 0, total: 0 },
	modulesCompleted: { completed: 0, total: 0 },
	modules: [],
	cells: [],
	student: { id: "s1", name: "Asha Rai", email: "asha@example.com" },
	enrolledAt: "2026-11-04T10:00:00Z",
	completedAt: null,
};

function renderTypeCell(enrollment: IEnrollment) {
	const column = enrollmentColumnsFor(undefined).find(
		(item) => item.id === "accessType",
	);
	const cell = column?.cell as (ctx: {
		row: { original: IEnrollment };
	}) => never;
	render(cell({ row: { original: enrollment } }));
}

describe("enrollment type column", () => {
	afterEach(cleanup);

	it("labels trial-only partial enrollments as a free trial", () => {
		renderTypeCell({ ...base, isFreeTrial: true });

		expect(screen.getByText("Free trial")).toBeTruthy();
		expect(screen.queryByText("partial")).toBeNull();
	});

	it("shows the access type for paying students", () => {
		renderTypeCell({ ...base, isFreeTrial: false, totalPaid: "5000.00" });

		expect(screen.getByText("partial")).toBeTruthy();
	});

	it("shows full access as full", () => {
		renderTypeCell({ ...base, accessType: "full" });

		expect(screen.getByText("full")).toBeTruthy();
	});
});
