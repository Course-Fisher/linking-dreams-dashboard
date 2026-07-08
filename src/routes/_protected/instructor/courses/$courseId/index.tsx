import { createFileRoute, redirect } from "@tanstack/react-router";

// Course details are now a preview dialog from the courses list — this bare
// route just forwards any deep link (or breadcrumb click) to the editor.
export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/",
)({
	beforeLoad: ({ params }) => {
		throw redirect({
			to: "/instructor/courses/$courseId/edit",
			params,
		});
	},
});
