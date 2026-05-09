import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/instructor/students/$studentId")({
  staticData: {
    breadcrumb: (match) => [match.params.studentId],
  },
});
