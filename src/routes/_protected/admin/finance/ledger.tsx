import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_protected/admin/finance/ledger")({
	beforeLoad: () => {
		throw redirect({ to: "/admin/finance/balance-history", replace: true });
	},
});
