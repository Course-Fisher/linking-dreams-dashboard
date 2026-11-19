// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import {
	type CurrentAccess,
	CurrentAccessProvider,
} from "./current-access-context";
import {
	useHasPermission,
	useOwnScope,
	usePermissions,
} from "./use-permission";

function withAccess(data: CurrentAccess | undefined, isSuccess = true) {
	return ({ children }: { children: ReactNode }) => (
		<CurrentAccessProvider value={{ data, isSuccess, persona: "admin" }}>
			{children}
		</CurrentAccessProvider>
	);
}

describe("usePermissions", () => {
	const access: CurrentAccess = {
		permissions: { courses: ["read"], enrollments: ["read", "update"] },
	};

	it("grants only the listed actions", () => {
		const { result } = renderHook(() => usePermissions(), {
			wrapper: withAccess(access),
		});

		expect(result.current.can("courses", "read")).toBe(true);
		expect(result.current.can("courses", "update")).toBe(false);
		expect(result.current.can("enrollments", "update")).toBe(true);
	});

	it("denies resources the role does not have", () => {
		const { result } = renderHook(() => usePermissions(), {
			wrapper: withAccess(access),
		});

		expect(result.current.can("finance", "read")).toBe(false);
	});

	it("denies everything before the access data has loaded", () => {
		const { result } = renderHook(() => usePermissions(), {
			wrapper: withAccess(undefined, false),
		});

		expect(result.current.isReady).toBe(false);
		expect(result.current.can("courses", "read")).toBe(false);
	});

	it("denies everything for a role with no permissions", () => {
		const { result } = renderHook(() => usePermissions(), {
			wrapper: withAccess({ permissions: {} }),
		});

		expect(result.current.isReady).toBe(true);
		expect(result.current.can("courses", "read")).toBe(false);
	});
});

describe("useHasPermission", () => {
	it("checks a single resource and action", () => {
		const wrapper = withAccess({ permissions: { students: ["read"] } });

		expect(
			renderHook(() => useHasPermission("students", "read"), { wrapper }).result
				.current,
		).toBe(true);
		expect(
			renderHook(() => useHasPermission("students", "delete"), { wrapper })
				.result.current,
		).toBe(false);
	});
});

describe("useOwnScope", () => {
	it("reports a scoped role", () => {
		const scope = { categoryIds: [1], instructorIds: [], courseIds: [] };
		const { result } = renderHook(() => useOwnScope(), {
			wrapper: withAccess({ permissions: {}, scope }),
		});

		expect(result.current.isScoped).toBe(true);
		expect(result.current.scope).toEqual(scope);
	});

	it("treats a missing scope as unrestricted", () => {
		const { result } = renderHook(() => useOwnScope(), {
			wrapper: withAccess({ permissions: {}, scope: null }),
		});

		expect(result.current.isScoped).toBe(false);
		expect(result.current.scope).toBeNull();
	});
});
