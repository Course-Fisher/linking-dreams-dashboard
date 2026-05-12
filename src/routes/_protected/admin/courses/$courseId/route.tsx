import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/courses/$courseId")({
  staticData: {
    breadcrumb: (match) => [match.params.courseId],
  },
});
