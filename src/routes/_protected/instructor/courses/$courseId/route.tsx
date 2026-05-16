import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId",
)({
	staticData: {
		breadcrumb: (match) => [match.params.courseId],
	},
});
