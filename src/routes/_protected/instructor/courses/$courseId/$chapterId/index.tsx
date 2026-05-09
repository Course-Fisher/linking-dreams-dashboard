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
      {courseId}, {chapterId}
    </div>
  );
}
