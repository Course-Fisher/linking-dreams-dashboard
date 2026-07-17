import { createFileRoute } from "@tanstack/react-router";
import { MembersView } from "#/features/instructor/organization/views";

export const Route = createFileRoute("/_protected/instructor/members/")({
	component: MembersView,
	staticData: {
		breadcrumb: "Members",
	},
});
