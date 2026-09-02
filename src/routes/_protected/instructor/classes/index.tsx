import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { InstructorClassesView } from "#/features/instructor/dashboard/views/classes";

const searchSchema = z.object({
	status: z.string().optional().catch(undefined),
	page: z.number().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/instructor/classes/")({
	component: RouteComponent,
	validateSearch: searchSchema,
	staticData: {
		breadcrumb: "Classes",
	},
});

function RouteComponent() {
	const { status = "all", page = 1 } = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<InstructorClassesView
			status={status}
			page={page}
			onStatusChange={(next) =>
				navigate({ search: (prev) => ({ ...prev, status: next }) })
			}
			onPageChange={(next) =>
				navigate({ search: (prev) => ({ ...prev, page: next }) })
			}
		/>
	);
}
