import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/$courseId/edit")({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Edit",
  },
});

function RouteComponent() {
  const { courseId } = Route.useParams();
  return <div>{courseId}</div>;
}
