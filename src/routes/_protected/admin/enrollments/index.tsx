import { createFileRoute } from "@tanstack/react-router";
import { EnrollmentsView } from "#/features/admin/enrollments/views";

export const Route = createFileRoute("/_protected/admin/enrollments/")({
	component: RouteComponent,
});

function RouteComponent() {
	return <EnrollmentsView />;
}
