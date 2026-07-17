import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { SECTION_BUILDER_TABS } from "#/features/instructor/courses/components/course-builder/section-builder-tabs";
import { SectionDetailPage } from "#/features/instructor/courses/views";

// The active content tab lives in the URL (`?tab=…`) so it survives reloads and
// is shareable. Unknown/absent values fall back to the layout's default tab.
const searchSchema = z.object({
	tab: z.enum(SECTION_BUILDER_TABS).optional().catch(undefined),
});

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/sections/$sectionId",
)({
	validateSearch: (search) => searchSchema.parse(search),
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
