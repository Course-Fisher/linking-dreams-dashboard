import CoursesView from "#/features/common/views/courses";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <CoursesView isAdmin />
    </div>
  );
}
