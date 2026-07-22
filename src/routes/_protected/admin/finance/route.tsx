import { createFileRoute, Outlet } from "@tanstack/react-router";

function FinanceLayout() {
	return <Outlet />;
}

export const Route = createFileRoute("/_protected/admin/finance")({
	component: FinanceLayout,
	staticData: {
		breadcrumb: ["Finance"],
	},
});
