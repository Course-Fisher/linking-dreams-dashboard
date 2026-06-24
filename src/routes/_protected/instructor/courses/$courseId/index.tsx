import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/",
)({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/instructor/courses/$courseId/edit",
			params: { courseId: params.courseId },
		});
	},
});
