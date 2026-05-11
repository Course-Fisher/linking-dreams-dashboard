import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/courses")({
  staticData: {
    breadcrumb: ["Courses"],
  },
});
