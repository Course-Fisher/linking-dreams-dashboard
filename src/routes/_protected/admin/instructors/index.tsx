import AdminInstructorsView from "#/features/admin/instructors/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/instructors/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <AdminInstructorsView />
    </div>
  );
}
