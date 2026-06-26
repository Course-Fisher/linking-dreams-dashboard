import { createFileRoute } from "@tanstack/react-router";
import { EnrollmentsView } from "#/features/instructor/enrollments/views";

export const Route = createFileRoute("/_protected/instructor/enrollments/")({
	component: RouteComponent,
});

function RouteComponent() {
	return <EnrollmentsView />;
}
