import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/instructor/courses/$courseId")({
  staticData: {
    breadcrumb: (match) => [match.params.courseId],
  },
});
