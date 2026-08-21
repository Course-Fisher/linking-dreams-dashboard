import {
	createFileRoute,
	stripSearchParams,
	useNavigate,
} from "@tanstack/react-router";
import * as z from "zod";
import { DaybookView } from "#/features/shared/finance/views/daybook";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	from: z.string().optional().catch(undefined),
	to: z.string().optional().catch(undefined),
	type: z
		.enum(["sale", "refund", "payout", "adjustment"])
		.optional()
		.catch(undefined),
	page: z.number().int().min(1).optional().catch(undefined),
});

function StatementPage() {
	const search = Route.useSearch();
	const navigate = useNavigate();

	return (
		<DaybookView
			viewerRole="instructor"
			filters={search}
			onFiltersChange={(next) =>
				navigate({
					to: "/instructor/finance/statement",
					search: next,
					replace: true,
				})
			}
		/>
	);
}

export const Route = createFileRoute(
	"/_protected/instructor/finance/statement",
)({
	component: StatementPage,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Statement",
	},
});
