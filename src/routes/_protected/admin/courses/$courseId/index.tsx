import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/admin/courses/$courseId/edit",
			params: { courseId: params.courseId },
		});
	},
});
