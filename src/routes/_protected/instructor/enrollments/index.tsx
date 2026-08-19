import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { EnrollmentsView } from "#/features/instructor/enrollments/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	enrollmentId: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/instructor/enrollments/")({
	component: RouteComponent,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
});

function RouteComponent() {
	return <EnrollmentsView />;
}
