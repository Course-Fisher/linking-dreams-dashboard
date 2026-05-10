import InstructorCoursesView from "#/features/instructor/courses/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/courses/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <InstructorCoursesView />
    </div>
  );
}
