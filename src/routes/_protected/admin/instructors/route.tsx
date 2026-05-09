import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/instructors")({
  staticData: {
    breadcrumb: ["Instructors"],
  },
});
