import { describe, expect, it } from "vitest";
import { actionsFor, MENUS, menuForPath, menusForGroup } from "./menus";

describe("menuForPath", () => {
	it("resolves the admin landing page", () => {
		expect(menuForPath("/admin")?.url).toBe("/admin");
		expect(menuForPath("/admin/")?.url).toBe("/admin");
	});

	it("matches nested routes to their section", () => {
		expect(menuForPath("/admin/courses/12/edit")?.url).toBe("/admin/courses");
		expect(menuForPath("/admin/enrollments")?.resource).toBe("enrollments");
	});

	it("prefers the most specific menu", () => {
		const specific = MENUS.filter((menu) =>
			menu.url?.startsWith("/admin/finance/"),
		);
		expect(specific.length).toBeGreaterThan(0);
		for (const menu of specific) {
			expect(menuForPath(`${menu.url}/x`)?.url).toBe(menu.url);
		}
	});

	it("returns nothing for unknown paths", () => {
		expect(menuForPath("/admin/does-not-exist")).toBeUndefined();
	});
});

describe("MENUS", () => {
	it("only leaves chats and the user's own account pages ungated", () => {
		const ungated = MENUS.filter(
			(menu) => menu.url && menu.titleKey && !menu.resource,
		).map((menu) => menu.url);

		expect(ungated.sort()).toEqual([
			"/admin/change-password",
			"/admin/chats",
			"/admin/passkeys",
			"/admin/profile",
		]);
	});

	it("has unique urls", () => {
		const urls = MENUS.map((menu) => menu.url).filter(Boolean);

		expect(new Set(urls).size).toBe(urls.length);
	});

	it("shows the chat notification count on the chats entry", () => {
		const chats = MENUS.find((menu) => menu.url === "/admin/chats");

		expect(chats?.badgeResource).toBe("chat");
	});

	it("lists the communication group entries", () => {
		const urls = menusForGroup("communication").map((menu) => menu.url);

		expect(urls).toContain("/admin/chats");
	});
});

describe("actionsFor", () => {
	it("prefers the actions the server reports for a resource", () => {
		expect(actionsFor("courses", { courses: ["read"] })).toEqual(["read"]);
	});

	it("falls back to the menu definition, then to CRUD", () => {
		expect(actionsFor("courses").length).toBeGreaterThan(0);
		expect(actionsFor("not_a_resource")).toEqual([
			"create",
			"read",
			"update",
			"delete",
		]);
	});
});

describe("class manager navigation", () => {
	const granted: Record<string, string[]> = {
		courses: ["read"],
		enrollments: ["read"],
		settings: ["read", "update"],
		students: ["read"],
	};
	const visibleUrls = MENUS.filter(
		(menu) =>
			menu.url &&
			menu.titleKey &&
			(!menu.resource ||
				granted[menu.resource]?.includes(menu.navAction ?? "read")),
	).map((menu) => menu.url);

	it("shows the sections the role can read", () => {
		expect(visibleUrls).toEqual(
			expect.arrayContaining([
				"/admin/courses",
				"/admin/enrollments",
				"/admin/chats",
			]),
		);
	});

	it("hides finance, transactions and instructor management", () => {
		for (const url of visibleUrls) {
			expect(url).not.toMatch(/finance|transactions|instructors/);
		}
	});

	it("lands on the first permitted section instead of the dashboard", () => {
		const landing = MENUS.find(
			(menu) =>
				!!menu.url &&
				menu.url !== "/admin" &&
				!!menu.titleKey &&
				!!menu.resource &&
				granted[menu.resource]?.includes(menu.navAction ?? "read"),
		);

		expect(landing?.url).toBeTruthy();
		expect(landing?.resource).toBeDefined();
	});
});
