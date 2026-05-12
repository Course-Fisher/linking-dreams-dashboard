import AdminStudentsView from "#/features/admin/students/views";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/students/")({
  component: RouteComponent,
});
function RouteComponent() {
  return (
    <div>
      <AdminStudentsView />
    </div>
  );
}
