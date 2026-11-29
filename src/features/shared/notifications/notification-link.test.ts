import { describe, expect, it } from "vitest";
import { resolveNotificationLink } from "./notification-link";
import type { INotification } from "./types";

function notification(
	type: INotification["type"],
	relatedId: number,
	target: INotification["target"],
): INotification {
	return {
		id: 1,
		userId: "u",
		type,
		relatedId,
		message: "",
		isRead: false,
		createdAt: "",
		target,
	};
}

describe("resolveNotificationLink", () => {
	it("opens a submitted assignment on the class assignments tab", () => {
		const link = resolveNotificationLink(
			notification("module_assignment_submitted", 12, {
				type: "module",
				id: 12,
				courseId: 3,
				tab: "assignments",
				itemId: 40,
			}),
			"instructor",
		);
		expect(link).toEqual({
			to: "/instructor/courses/$courseId/modules/$moduleId",
			params: { courseId: "3", moduleId: "12" },
			search: { tab: "assignments" },
		});
	});

	it("opens the class when a teacher starts it", () => {
		const link = resolveNotificationLink(
			notification("class_started", 9, {
				type: "module",
				id: 9,
				courseId: 3,
			}),
			"admin",
		);
		expect(link).toMatchObject({
			to: "/admin/courses/$courseId/modules/$moduleId",
			params: { courseId: "3", moduleId: "9" },
		});
	});

	it("opens the course chat for a chat message", () => {
		const link = resolveNotificationLink(
			notification("chat_message", 3, { type: "chat", id: 3, courseId: 3 }),
			"admin",
		);
		expect(link).toEqual({ to: "/admin/chats", search: { courseId: "3" } });
	});

	it("keeps enrollment links on the enrollment id", () => {
		const link = resolveNotificationLink(
			notification("enrollment", 55, {
				type: "enrollment",
				id: 55,
				courseId: 3,
			}),
			"admin",
		);
		expect(link).toEqual({
			to: "/admin/enrollments",
			search: { enrollmentId: "55" },
		});
	});
});
