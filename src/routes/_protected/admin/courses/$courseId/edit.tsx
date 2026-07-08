import { createFileRoute } from "@tanstack/react-router";
import { CourseEditPage } from "#/features/admin/courses/views";

export const Route = createFileRoute(
	"/_protected/admin/courses/$courseId/edit",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Edit"],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();
	// Shell (`_protected/admin.tsx`) sizes every route's root to fill the
	// available height automatically — this page just adds its own spacing.
	return (
		<div className="flex flex-col gap-4 py-4">
			<CourseEditPage courseId={courseId} />
		</div>
	);
}
