import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/students/$studentId")({
  staticData: {
    breadcrumb: (match) => [match.params.studentId],
  },
});
