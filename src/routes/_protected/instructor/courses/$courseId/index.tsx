import InstructorSectionsView from "#/features/instructor/courses/views/sections";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_protected/instructor/courses/$courseId/",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { courseId } = Route.useParams();

  return (
    <div>
      <InstructorSectionsView courseId={courseId} />
    </div>
  );
}
