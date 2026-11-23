// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCourse, fetchCourses } from "#/features/admin/courses/services";
import { CourseMultiCombobox } from "./course-multi-combobox";

vi.mock("#/features/admin/courses/services", () => ({
	fetchCourses: vi.fn(),
	fetchCourse: vi.fn(),
	fetchLessons: vi.fn(),
	fetchSection: vi.fn(),
	fetchSections: vi.fn(),
	fetchCourseReviews: vi.fn(),
	fetchCourseWishlists: vi.fn(),
	fetchAdminDashboardCourses: vi.fn(),
}));

function renderPicker(value: string[], onChange = vi.fn()) {
	render(
		<QueryClientProvider
			client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
		>
			<CourseMultiCombobox value={value} onChange={onChange} />
		</QueryClientProvider>,
	);
}

describe("CourseMultiCombobox", () => {
	afterEach(cleanup);

	it("shows a chip for every selected course", async () => {
		vi.mocked(fetchCourses).mockResolvedValue({
			data: [
				{ id: 1, title: "PTE Academic" },
				{ id: 2, title: "IELTS Academic" },
			],
		} as never);

		renderPicker(["1", "2"]);

		expect(await screen.findByText("PTE Academic")).toBeTruthy();
		expect(await screen.findByText("IELTS Academic")).toBeTruthy();
	});

	it("loads the title of a selected course missing from the first results", async () => {
		vi.mocked(fetchCourses).mockResolvedValue({ data: [] } as never);
		vi.mocked(fetchCourse).mockResolvedValue({
			id: 150,
			title: "Finnish A1",
		} as never);

		renderPicker(["150"]);

		expect(await screen.findByText("Finnish A1")).toBeTruthy();
	});

	it("shows the placeholder when nothing is selected", async () => {
		vi.mocked(fetchCourses).mockResolvedValue({ data: [] } as never);

		renderPicker([]);

		expect(await screen.findByPlaceholderText("Search courses")).toBeTruthy();
	});
});
