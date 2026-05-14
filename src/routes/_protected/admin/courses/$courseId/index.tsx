import CourseDetailsView from "#/features/common/views/courses/details";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { courseId } = Route.useParams();

  return (
    <div>
      <CourseDetailsView courseId={courseId} isAdmin />
    </div>
  );
}
