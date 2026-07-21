import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import AdminInstructorsView from "#/features/admin/instructors/views";

const searchSchema = z.object({
	status: z
		.enum(["all", "pending", "approved", "rejected"])
		.optional()
		.catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/instructors/")({
	component: AdminInstructorsView,
	validateSearch: (search) => searchSchema.parse(search),
});
