import { createFileRoute } from "@tanstack/react-router";
import { CourseEditPage } from "#/features/instructor/courses/views";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/edit",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Edit"],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	// Shell (`_protected/instructor.tsx`) sizes every route's root to fill the
	// available height automatically — this page just adds its own spacing.
	return (
		<div className="flex flex-col gap-4 py-4">
			<CourseEditPage courseId={courseId} />
		</div>
	);
}
