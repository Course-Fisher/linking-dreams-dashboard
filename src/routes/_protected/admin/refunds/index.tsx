import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { RefundsView } from "#/features/shared/refunds/views";

const searchSchema = z.object({
	status: z
		.enum(["pending", "approved", "rejected"])
		.optional()
		.catch(undefined),
	refundId: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/admin/refunds/")({
	component: () => <RefundsView viewerRole="admin" />,
	validateSearch: (search) => searchSchema.parse(search),
	staticData: {
		breadcrumb: "Refunds",
	},
});
