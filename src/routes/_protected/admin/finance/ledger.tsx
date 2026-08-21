import {
	createFileRoute,
	stripSearchParams,
	useNavigate,
} from "@tanstack/react-router";
import * as z from "zod";
import { LedgerView } from "#/features/shared/finance/views/ledger";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	from: z.string().optional().catch(undefined),
	to: z.string().optional().catch(undefined),
	instructorId: z.string().optional().catch(undefined),
	page: z.number().int().min(1).optional().catch(undefined),
});

function LedgerPage() {
	const search = Route.useSearch();
	const navigate = useNavigate();

	return (
		<LedgerView
			filters={search}
			onFiltersChange={(next) =>
				navigate({ to: "/admin/finance/ledger", search: next, replace: true })
			}
		/>
	);
}

export const Route = createFileRoute("/_protected/admin/finance/ledger")({
	component: LedgerPage,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Ledger",
	},
});
