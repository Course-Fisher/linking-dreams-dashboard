// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fetchInstructorAccess } from "#/features/instructor/access/services";
import { fetchCurrentOrganization } from "#/features/shared/organization/services";
import { authClient } from "#/lib/auth-client";
import { useAuthDestination } from "./use-auth-destination";

vi.mock("#/lib/auth-client", () => ({
	authClient: { useSession: vi.fn() },
}));
vi.mock("#/features/instructor/access/services", () => ({
	fetchInstructorAccess: vi.fn(),
}));
vi.mock("#/features/shared/organization/services", () => ({
	fetchCurrentOrganization: vi.fn(),
	fetchMembers: vi.fn(),
	fetchRoles: vi.fn(),
	fetchScopeCategoryOptions: vi.fn(),
	fetchScopeCourseOptions: vi.fn(),
	fetchScopeInstructorOptions: vi.fn(),
}));

function signedIn(user: Record<string, unknown>) {
	vi.mocked(authClient.useSession).mockReturnValue({
		data: { user },
		isPending: false,
		isRefetching: false,
	} as never);
}

function run(redirect?: string) {
	const client = new QueryClient();
	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={client}>{children}</QueryClientProvider>
	);
	return renderHook(() => useAuthDestination(redirect), { wrapper });
}

async function settled(result: { current: { status: string } }) {
	await waitFor(() => expect(result.current.status).not.toBe("pending"));
	return result.current;
}

describe("useAuthDestination", () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("reports unauthenticated when there is no session", async () => {
		vi.mocked(authClient.useSession).mockReturnValue({
			data: null,
			isPending: false,
			isRefetching: false,
		} as never);

		const { result } = run();

		expect(await settled(result)).toEqual({ status: "unauthenticated" });
	});

	it("sends platform members to the admin area", async () => {
		signedIn({ role: "user", accountType: null });
		vi.mocked(fetchCurrentOrganization).mockResolvedValue({
			kind: "platform",
		} as never);
		vi.mocked(fetchInstructorAccess).mockRejectedValue(new Error("403"));

		const { result } = run();

		expect(await settled(result)).toEqual({ status: "ready", to: "/admin" });
	});

	it("sends approved instructors to the instructor area", async () => {
		signedIn({ role: "instructor", accountType: "instructor" });
		vi.mocked(fetchInstructorAccess).mockResolvedValue({
			hasFullAccess: true,
		} as never);

		const { result } = run();

		expect(await settled(result)).toEqual({
			status: "ready",
			to: "/instructor",
		});
	});

	it("keeps an explicit redirect for approved instructors", async () => {
		signedIn({ role: "instructor", accountType: "instructor" });
		vi.mocked(fetchInstructorAccess).mockResolvedValue({
			hasFullAccess: true,
		} as never);

		const { result } = run("/instructor/courses");

		expect(await settled(result)).toEqual({
			status: "ready",
			to: "/instructor/courses",
		});
	});

	it("sends an applicant with a profile to onboarding even without an instructor account type", async () => {
		signedIn({ role: "user", accountType: null });
		vi.mocked(fetchCurrentOrganization).mockRejectedValue(new Error("403"));
		vi.mocked(fetchInstructorAccess).mockResolvedValue({
			hasFullAccess: false,
		} as never);

		const { result } = run();

		expect(await settled(result)).toEqual({
			status: "ready",
			to: "/onboarding",
		});
	});

	it("falls back to no-workspace when the account has neither a workspace nor a profile", async () => {
		signedIn({ role: "user", accountType: "student" });
		vi.mocked(fetchCurrentOrganization).mockRejectedValue(new Error("403"));
		vi.mocked(fetchInstructorAccess).mockRejectedValue(new Error("403"));

		const { result } = run();

		expect(await settled(result)).toEqual({
			status: "no-workspace",
			isError: true,
		});
	});
});
