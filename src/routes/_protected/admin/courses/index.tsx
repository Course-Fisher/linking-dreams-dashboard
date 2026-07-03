import { createFileRoute } from "@tanstack/react-router";
import { CoursesView } from "#/features/admin/courses/views";

export const Route = createFileRoute("/_protected/admin/courses/")({
	component: CoursesView,
});
