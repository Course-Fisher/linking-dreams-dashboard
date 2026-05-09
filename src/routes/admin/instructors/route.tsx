import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/instructors")({
  staticData: {
    breadcrumb: ["Instructors"],
  },
});
