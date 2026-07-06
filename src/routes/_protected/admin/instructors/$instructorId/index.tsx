import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/admin/instructors/$instructorId/",
)({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/admin/instructors/$instructorId/edit",
			params,
		});
	},
});
