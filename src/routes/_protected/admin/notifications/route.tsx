import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/notifications")({
  staticData: {
    breadcrumb: ["Notifications"],
  },
});
