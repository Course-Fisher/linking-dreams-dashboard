import InstructorEnrollmentsView from "#/features/instructor/courses/views/enrollments";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/courses/enrollments")({
  component: RouteComponent,
  staticData: { breadcrumb: "Enrollments" },
});

function RouteComponent() {
  return (
    <div>
      <InstructorEnrollmentsView />
    </div>
  );
}
