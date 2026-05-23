import { createFileRoute } from "@tanstack/react-router";
import { CourseSectionLessonsView } from "#/features/shared/courses/views/section-lessons";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/lessons/$sectionId/",
)({
	component: RouteComponent,
});

function RouteComponent() {
	const { sectionId } = Route.useParams();

	return (
		<CourseSectionLessonsView
			sectionId={sectionId}
		/>
	);
}
