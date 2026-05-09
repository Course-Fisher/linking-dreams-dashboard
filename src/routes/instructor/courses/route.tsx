import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/instructor/courses")({
  staticData: {
    breadcrumb: ["Courses"],
  },
});
