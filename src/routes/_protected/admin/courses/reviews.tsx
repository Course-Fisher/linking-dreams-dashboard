import AdminReviewsView from "#/features/admin/courses/views/reviews";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/reviews")({
  component: RouteComponent,
  staticData: { breadcrumb: "Reviews" },
});

function RouteComponent() {
  return (
    <div>
      <AdminReviewsView />
    </div>
  );
}
