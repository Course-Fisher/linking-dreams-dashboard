import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/courses/reviews")({
  component: RouteComponent,
  staticData: { breadcrumb: "Reviews" },
});

function RouteComponent() {
  return <div></div>;
}
