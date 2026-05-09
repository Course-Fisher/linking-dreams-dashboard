import AdminNotificationsView from "#/features/admin/students/views/notifications";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/students/notifications")({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Notifications",
  },
});

function RouteComponent() {
  return (
    <div>
      <AdminNotificationsView />
    </div>
  );
}
