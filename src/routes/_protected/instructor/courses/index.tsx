import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { coursesListSearchSchema } from "#/features/instructor/courses/schema";
import { CoursesView } from "#/features/instructor/courses/views";
import { searchDefaults } from "#/lib/search-defaults";

export const Route = createFileRoute("/_protected/instructor/courses/")({
	component: CoursesView,
	validateSearch: coursesListSearchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(coursesListSearchSchema))],
	},
});
