import { Button } from "#/components/ui/button";
import InstructorCoursesView from "#/features/instructor/courses/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/courses/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <Button>New Course</Button>
      </div>
      <InstructorCoursesView />
    </div>
  );
}
