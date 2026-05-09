import AdminInstructorsView from "#/features/admin/instructors/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/instructors/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div>
      <AdminInstructorsView />
    </div>
  );
}
