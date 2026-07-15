import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { COURSE_BUILDER_TABS } from "#/features/instructor/courses/components/course-builder/builder-tabs";
import { CourseEditPage } from "#/features/instructor/courses/views";

const searchSchema = z.object({
	tab: z.enum(COURSE_BUILDER_TABS).optional().catch(undefined),
});

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/edit",
)({
	validateSearch: (search) => searchSchema.parse(search),
	component: RouteComponent,
	staticData: {
		breadcrumb: () => ["Edit"],
	},
});

function RouteComponent() {
	const { courseId } = Route.useParams();

	return (
		<div className="flex flex-col gap-4 py-4">
			<CourseEditPage courseId={courseId} />
		</div>
	);
}
