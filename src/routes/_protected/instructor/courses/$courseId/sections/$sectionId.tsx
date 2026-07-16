import { createFileRoute } from "@tanstack/react-router";
import { SectionDetailPage } from "#/features/instructor/courses/views";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/sections/$sectionId",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: (match) => [match.params.sectionId],
	},
});

function RouteComponent() {
	const { courseId, sectionId } = Route.useParams();

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 py-4">
			<SectionDetailPage courseId={courseId} sectionId={sectionId} />
		</div>
	);
}
