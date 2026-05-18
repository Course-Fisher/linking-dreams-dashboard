import { CourseEditPage } from "#/features/common/views/courses/edit";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_protected/instructor/courses/$courseId/edit",
)({
  component: RouteComponent,
  staticData: {
    breadcrumb: () => ["Edit"],
  },
});

function RouteComponent() {
  const { courseId } = Route.useParams();

  return (
    <div className="py-4">
      <CourseEditPage courseId={courseId} />
    </div>
  );
}
