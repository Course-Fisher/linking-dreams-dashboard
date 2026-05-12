import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/students/$studentId")({
  staticData: {
    breadcrumb: (match) => [match.params.studentId],
  },
});
