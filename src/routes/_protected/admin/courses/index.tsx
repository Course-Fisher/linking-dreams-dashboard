import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { CoursesView } from "#/features/admin/courses/views";

const searchSchema = z.object({
	reviewStatus: z
		.enum(["draft", "pending", "reviewed", "rejected"])
		.optional()
		.catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/courses/")({
	component: CoursesView,
	validateSearch: (search) => searchSchema.parse(search),
});
