import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/instructors/$instructorId")({
  staticData: {
    breadcrumb: (match) => [match.params.instructorId],
  },
});
