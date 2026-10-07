import {
	createFileRoute,
	stripSearchParams,
	useNavigate,
} from "@tanstack/react-router";
import * as z from "zod";
import { OfferResponsesView } from "#/features/shared/offer-responses/views";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	from: z.string().optional().catch(undefined),
	to: z.string().optional().catch(undefined),
	page: z.number().int().min(1).optional().catch(undefined),
});

function Page() {
	const search = Route.useSearch();
	const navigate = useNavigate();

	return (
		<OfferResponsesView
			viewerRole="instructor"
			filters={search}
			onFiltersChange={(next) =>
				navigate({
					to: "/instructor/offer-responses",
					search: next,
					replace: true,
				})
			}
		/>
	);
}

export const Route = createFileRoute("/_protected/instructor/offer-responses")({
	component: Page,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Offer responses",
	},
});
