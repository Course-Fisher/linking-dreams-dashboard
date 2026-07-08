import { createFileRoute, redirect } from "@tanstack/react-router";

// Instructor details are a preview dialog from the instructors list (see
// InstructorDetailsDialog) — this bare route just forwards any deep link
// (or breadcrumb click) to the editor.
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
