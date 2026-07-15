import { createFileRoute } from "@tanstack/react-router";
import { getSectionOptions } from "#/features/admin/courses/queries";

export const Route = createFileRoute(
	"/_protected/admin/courses/$courseId/sections/$sectionId",
)({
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
