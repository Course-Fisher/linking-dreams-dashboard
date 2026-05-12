import { Button } from "#/components/ui/button";
import InstructorNotificationsView from "#/features/instructor/students/views/notifications";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/students/notifications")({
  component: RouteComponent,
  staticData: {
    breadcrumb: "Notifications",
  },
});

function RouteComponent() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-end">
        <Button>New Notification</Button>
      </div>
      <InstructorNotificationsView />
    </div>
  );
}
