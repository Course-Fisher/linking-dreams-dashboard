import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { EnrollmentsView } from "#/features/admin/enrollments/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	enrollmentId: z.string().optional().catch(undefined),
	courseId: z.string().optional().catch(undefined),
	status: z
		.enum(["active", "completed", "cancelled", "refunded"])
		.optional()
		.catch(undefined),
	trial: z.enum(["only", "exclude"]).optional().catch(undefined),
	page: z.number().int().min(1).default(1).catch(1),
	sortBy: z
		.enum(["enrolledAt", "completedAt", "pricePaid", "status", "crn"])
		.default("enrolledAt")
		.catch("enrolledAt"),
	sortOrder: z.enum(["asc", "desc"]).default("desc").catch("desc"),
});

export const Route = createFileRoute("/_protected/admin/enrollments/")({
	component: RouteComponent,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
});

function RouteComponent() {
	return <EnrollmentsView />;
}
