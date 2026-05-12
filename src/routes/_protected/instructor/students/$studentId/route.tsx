import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/instructor/students/$studentId")({
  staticData: {
    breadcrumb: (match) => [match.params.studentId],
  },
});
