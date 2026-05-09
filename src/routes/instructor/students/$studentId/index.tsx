import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/instructor/students/$studentId/")({
  component: RouteComponent,
});

function RouteComponent() {
  const { studentId } = Route.useParams();
  return <div>{studentId}</div>;
}
