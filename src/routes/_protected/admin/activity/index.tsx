import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminActivityView } from "#/features/admin/activity/views";

const activitySearchSchema = z.object({
	excludeSelf: z.boolean().catch(true),
	securityOnly: z.boolean().catch(false),
	actorId: z.string().catch(""),
	resource: z.string().catch(""),
	action: z.string().catch(""),
	from: z.string().catch(""),
	to: z.string().catch(""),
	page: z.number().int().min(1).catch(1),
});

export const Route = createFileRoute("/_protected/admin/activity/")({
	component: AdminActivityView,
	validateSearch: activitySearchSchema,
	staticData: {
		breadcrumb: ["Activity log"],
	},
});
