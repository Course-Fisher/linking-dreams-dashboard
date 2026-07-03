import { createFileRoute } from "@tanstack/react-router";
import { CourseCreatePage } from "#/features/instructor/courses/views";

export const Route = createFileRoute("/_protected/instructor/courses/create")({
	component: CourseCreatePage,
	staticData: {
		breadcrumb: ["Create Course"],
	},
});
