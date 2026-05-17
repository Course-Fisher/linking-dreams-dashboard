import { createFileRoute } from "@tanstack/react-router";
import { CourseCreatePage } from "#/features/common/views/courses/create";

export const Route = createFileRoute("/_protected/instructor/courses/create")({
  component: RouteComponent,
  staticData: {
    breadcrumb: ["Create Course"],
  },
});

function RouteComponent() {
  return (
    <div className="py-4">
      <CourseCreatePage />
    </div>
  );
}
