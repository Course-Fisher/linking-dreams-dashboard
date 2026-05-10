import InstructorLessonsView from "#/features/instructor/courses/views/lessons";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_protected/instructor/courses/$courseId/$chapterId/",
)({
  component: RouteComponent,
  staticData: {
    breadcrumb: (match) => [match.params.chapterId],
  },
});

function RouteComponent() {
  const { courseId, chapterId } = Route.useParams();
  return (
    <div>
      <InstructorLessonsView courseId={courseId} sectionId={chapterId} />
    </div>
  );
}
