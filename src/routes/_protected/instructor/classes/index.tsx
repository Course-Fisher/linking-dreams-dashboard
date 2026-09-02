import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import * as z from "zod";
import { InstructorClassesView } from "#/features/instructor/dashboard/views/classes";
import { searchDefaults } from "#/lib/search-defaults";

const searchSchema = z.object({
	status: z.string().catch("all").default("all"),
	courseId: z.string().catch("").default(""),
	page: z.number().int().min(1).catch(1).default(1),
});

export const Route = createFileRoute("/_protected/instructor/classes/")({
	component: RouteComponent,
	validateSearch: searchSchema,
	search: {
		middlewares: [stripSearchParams(searchDefaults(searchSchema))],
	},
	staticData: {
		breadcrumb: "Classes",
	},
});

function RouteComponent() {
	const { status, courseId, page } = Route.useSearch();
	const navigate = Route.useNavigate();

	const patch = (next: Partial<z.infer<typeof searchSchema>>) =>
		navigate({ search: (prev) => ({ ...prev, ...next }), replace: true });

	return (
		<InstructorClassesView
			status={status}
			courseId={courseId}
			page={page}
			onStatusChange={(next) => patch({ status: next })}
			onCourseChange={(next) => patch({ courseId: next })}
			onPageChange={(next) => patch({ page: next })}
		/>
	);
}
