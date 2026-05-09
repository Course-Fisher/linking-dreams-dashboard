import AdminCoursesView from "#/features/admin/courses/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <AdminCoursesView />
    </div>
  );
}
