import { createFileRoute } from "@tanstack/react-router";
import { CourseEditPage } from "#/features/common/views/courses/edit";

export const Route = createFileRoute(
  "/_protected/admin/courses/$courseId/edit",
)({
  component: RouteComponent,
  staticData: {
    breadcrumb: (match) => [`Edit: ${match.params.courseId}`],
  },
});

function RouteComponent() {
  const { courseId } = Route.useParams();
  return (
    <div className="py-4">
      <CourseEditPage courseId={courseId} isAdmin />
    </div>
  );
}
