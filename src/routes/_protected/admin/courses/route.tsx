import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses")({
  staticData: {
    breadcrumb: ["Courses"],
  },
});
