import { createFileRoute } from "@tanstack/react-router";
import { CouponsView } from "#/features/admin/coupons/views";

export const Route = createFileRoute("/_protected/admin/coupons/")({
	component: CouponsView,
	staticData: {
		breadcrumb: "Coupons",
	},
});
