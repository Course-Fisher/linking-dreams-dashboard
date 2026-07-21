import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { cn } from "#/lib/utils";

const TABS = [
	{ to: "/admin/finance", label: "Balances" },
	{ to: "/admin/finance/daybook", label: "Daybook" },
	{ to: "/admin/finance/ledger", label: "Ledger" },
] as const;

function FinanceLayout() {
	return (
		<div className="flex flex-col gap-4">
			<nav
				aria-label="Finance sections"
				className="flex w-fit items-center gap-1 rounded-lg bg-muted p-1"
			>
				{TABS.map((tab) => (
					<Link
						key={tab.to}
						to={tab.to}
						activeOptions={{ exact: tab.to === "/admin/finance" }}
						className={cn(
							"rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
							"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						)}
						activeProps={{
							className: "bg-background text-foreground shadow-sm",
						}}
					>
						{tab.label}
					</Link>
				))}
			</nav>
			<Outlet />
		</div>
	);
}

export const Route = createFileRoute("/_protected/admin/finance")({
	component: FinanceLayout,
	staticData: {
		breadcrumb: ["Finance"],
	},
});
