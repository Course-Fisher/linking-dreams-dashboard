import AdminEnrollmentsView from "#/features/admin/courses/views/enrollments";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/enrollments")({
  component: RouteComponent,
  staticData: { breadcrumb: "Enrollments" },
});

function RouteComponent() {
  return (
    <div>
      <AdminEnrollmentsView />
    </div>
  );
}
