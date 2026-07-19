import { createFileRoute } from "@tanstack/react-router";
import { getLessonsOptions } from "#/features/instructor/courses/queries";
import { LessonDetailPage } from "#/features/instructor/courses/views";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/sections/$sectionId/lessons/$lessonId",
)({
	loader: async ({ context, params }) => {
		try {
			const { data } = await context.queryClient.ensureQueryData(
				getLessonsOptions(params.sectionId),
			);
			const lesson = data.find((item) => String(item.id) === params.lessonId);
			return { title: lesson?.title };
		} catch {
			return { title: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { title?: string } | undefined)?.title ?? "Lesson",
		],
	},
	component: RouteComponent,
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
