import {
	createFileRoute,
	stripSearchParams,
	useNavigate,
} from "@tanstack/react-router";
import * as z from "zod";
import { EarningsView } from "#/features/shared/finance/views/earnings";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	from: z.string().optional().catch(undefined),
	to: z.string().optional().catch(undefined),
	instructorId: z.string().optional().catch(undefined),
});

function Page() {
	const search = Route.useSearch();
	const navigate = useNavigate();

	return (
		<EarningsView
			filters={search}
			onFiltersChange={(next) =>
				navigate({
					to: "/admin/finance/earnings",
					search: next,
					replace: true,
				})
			}
		/>
	);
}

export const Route = createFileRoute("/_protected/admin/finance/earnings")({
	component: Page,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Student transactions",
	},
});
