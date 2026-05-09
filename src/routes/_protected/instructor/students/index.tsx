import InstructorStudentsView from "#/features/instructor/students/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/students/")({
  component: RouteComponent,
});
function RouteComponent() {
  return (
    <div>
      <InstructorStudentsView />
    </div>
  );
}
