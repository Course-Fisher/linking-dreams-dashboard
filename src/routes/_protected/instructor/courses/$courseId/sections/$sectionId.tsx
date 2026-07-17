import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { SECTION_BUILDER_TABS } from "#/features/instructor/courses/components/course-builder/section-builder-tabs";
import { getSectionOptions } from "#/features/instructor/courses/queries";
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
	// Prefetch the section so the breadcrumb shows its title, not the raw id.
	loader: async ({ context, params }) => {
		try {
			const section = await context.queryClient.ensureQueryData(
				getSectionOptions(params.courseId, params.sectionId),
			);
			return { title: section.title };
		} catch {
			return { title: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { title?: string } | undefined)?.title ?? "Section",
		],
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
