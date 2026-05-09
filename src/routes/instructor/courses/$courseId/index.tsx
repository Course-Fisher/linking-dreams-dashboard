import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/instructor/courses/$courseId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { courseId } = Route.useParams();
  return <div>{courseId}</div>;
}
