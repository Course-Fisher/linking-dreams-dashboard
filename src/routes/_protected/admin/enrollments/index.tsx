import { createFileRoute } from "@tanstack/react-router";

import { EnrollmentsView } from "#/features/shared/enrollments/views";

export const Route = createFileRoute("/_protected/admin/enrollments/")({
	component: RouteComponent,
});

function RouteComponent() {
	return <EnrollmentsView isAdmin />;
}
