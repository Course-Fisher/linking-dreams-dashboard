import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import AdminInstructorsView from "#/features/admin/instructors/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	status: z
		.enum(["all", "pending", "approved", "rejected"])
		.optional()
		.catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/instructors/")({
	component: AdminInstructorsView,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
});
