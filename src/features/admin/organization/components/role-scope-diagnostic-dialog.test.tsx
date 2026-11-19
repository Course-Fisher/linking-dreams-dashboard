// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchRoleScopeDiagnostic } from "#/features/shared/organization/services";
import type { IRoleScopeDiagnostic } from "#/features/shared/organization/types";
import { RoleScopeDiagnosticDialog } from "./role-scope-diagnostic-dialog";

vi.mock("#/features/shared/organization/services", () => ({
	fetchRoleScopeDiagnostic: vi.fn(),
	fetchCurrentOrganization: vi.fn(),
	fetchMembers: vi.fn(),
	fetchRoles: vi.fn(),
	fetchScopeCategoryOptions: vi.fn(),
	fetchScopeCourseOptions: vi.fn(),
	fetchScopeInstructorOptions: vi.fn(),
}));

const diagnostic: IRoleScopeDiagnostic = {
	role: "class_manager",
	permissions: { courses: ["read"] },
	isScoped: true,
	scopeRows: [
		{
			scopeType: "category",
			targetId: 1,
			targetLabel: "Finland",
			isOrphaned: false,
		},
		{
			scopeType: "instructor",
			targetId: "t1",
			targetLabel: null,
			isOrphaned: true,
		},
	],
	totals: {
		courses: 6,
		inCategories: 3,
		byInstructors: 4,
		inCourseList: null,
		visibleToRole: 0,
	},
	sampleVisibleCourses: [],
	members: [{ userId: "u1", name: "Aashish", otherRoles: ["support"] }],
	findings: [
		"A instructor scope row points to something that no longer exists.",
	],
};

function renderDialog() {
	render(
		<QueryClientProvider
			client={
				new QueryClient({ defaultOptions: { queries: { retry: false } } })
			}
		>
			<RoleScopeDiagnosticDialog
				roleId="role-1"
				roleName="class_manager"
				isOpen
				onOpenChange={() => {}}
			/>
		</QueryClientProvider>,
	);
}

describe("RoleScopeDiagnosticDialog", () => {
	afterEach(cleanup);

	it("shows the findings, counts, scope rows and members", async () => {
		vi.mocked(fetchRoleScopeDiagnostic).mockResolvedValue(diagnostic);

		renderDialog();

		expect(await screen.findByText(/no longer exists/i)).toBeTruthy();
		expect(screen.getByText("Finland")).toBeTruthy();
		expect(screen.getByText("Missing")).toBeTruthy();
		expect(screen.getByText("Visible to this role")).toBeTruthy();
		expect(screen.getByText(/also support/)).toBeTruthy();
		expect(screen.getByText("Not set")).toBeTruthy();
	});

	it("offers a retry when the check fails", async () => {
		vi.mocked(fetchRoleScopeDiagnostic).mockRejectedValue(new Error("403"));

		renderDialog();

		expect(await screen.findByText(/couldn't run the check/i)).toBeTruthy();
	});
});
