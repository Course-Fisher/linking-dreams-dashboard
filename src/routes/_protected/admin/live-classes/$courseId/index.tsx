import { createFileRoute } from "@tanstack/react-router";
import { ModulesPage } from "#/features/admin/course-modules/views";

export const Route = createFileRoute(
	"/_protected/admin/live-classes/$courseId/",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Live Classes"],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();
	return <ModulesPage courseId={courseId} />;
}
