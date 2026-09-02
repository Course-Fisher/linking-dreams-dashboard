import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { studentsListSearchSchema } from "#/features/instructor/students/schema";
import InstructorStudentsView from "#/features/instructor/students/views";
import { searchDefaults } from "#/lib/search-defaults";

export const Route = createFileRoute("/_protected/instructor/students/")({
	component: InstructorStudentsView,
	validateSearch: studentsListSearchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(studentsListSearchSchema))],
	},
});
