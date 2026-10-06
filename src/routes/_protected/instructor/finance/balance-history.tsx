import {
	createFileRoute,
	stripSearchParams,
	useNavigate,
} from "@tanstack/react-router";
import * as z from "zod";
import { BalanceHistoryView } from "#/features/shared/finance/views/balance-history";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	from: z.string().optional().catch(undefined),
	to: z.string().optional().catch(undefined),
});

function Page() {
	const search = Route.useSearch();
	const navigate = useNavigate();

	return (
		<BalanceHistoryView
			viewerRole="instructor"
			filters={search}
			onFiltersChange={(next) =>
				navigate({
					to: "/instructor/finance/balance-history",
					search: next,
					replace: true,
				})
			}
		/>
	);
}

export const Route = createFileRoute(
	"/_protected/instructor/finance/balance-history",
)({
	component: Page,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Balance history",
	},
});
