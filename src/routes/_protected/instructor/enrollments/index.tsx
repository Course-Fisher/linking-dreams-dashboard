import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { enrollmentsListSearchSchema } from "#/features/instructor/enrollments/schema";
import { EnrollmentsView } from "#/features/instructor/enrollments/views";
import { searchDefaults } from "#/lib/search-defaults";

export const Route = createFileRoute("/_protected/instructor/enrollments/")({
	component: EnrollmentsView,
	validateSearch: enrollmentsListSearchSchema,
	search: {
		middlewares: [
			stripSearchParams(searchDefaults(enrollmentsListSearchSchema)),
		],
	},
});
