import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { getLessonOptions } from "#/features/instructor/courses/queries";
import { LessonDetailPage } from "#/features/instructor/courses/views";
import { LESSON_BUILDER_TABS } from "#/features/shared/courses/components/section-builder-layout";

const searchSchema = z.object({
	tab: z.enum(LESSON_BUILDER_TABS).optional().catch(undefined),
});

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/sections/$sectionId/lessons/$lessonId",
)({
	validateSearch: (search) => searchSchema.parse(search),
	component: RouteComponent,
	loader: async ({ context, params }) => {
		try {
			const lesson = await context.queryClient.ensureQueryData(
				getLessonOptions(params.sectionId, params.lessonId),
			);
			return { title: lesson.title };
		} catch {
			return { title: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { title?: string } | undefined)?.title ?? "Lesson",
		],
	},
});

function RouteComponent() {
	const { courseId, sectionId, lessonId } = Route.useParams();

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 py-4">
			<LessonDetailPage
				courseId={courseId}
				sectionId={sectionId}
				lessonId={lessonId}
			/>
		</div>
	);
}
