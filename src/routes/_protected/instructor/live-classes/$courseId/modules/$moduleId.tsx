import { createFileRoute } from "@tanstack/react-router";
import { ModuleDetailPage } from "#/features/shared/course-modules/views";

export const Route = createFileRoute(
	"/_protected/instructor/live-classes/$courseId/modules/$moduleId",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Live Class"],
	},
});

function RouteComponent() {
	const { courseId, moduleId } = Route.useParams();
	return <ModuleDetailPage courseId={courseId} moduleId={moduleId} />;
}
