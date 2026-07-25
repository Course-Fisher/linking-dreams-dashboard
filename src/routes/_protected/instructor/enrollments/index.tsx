import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import { EnrollmentsView } from "#/features/instructor/enrollments/views";

const searchSchema = z.object({
	enrollmentId: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_protected/instructor/enrollments/")({
	component: RouteComponent,
	validateSearch: (search) => searchSchema.parse(search),
});

function RouteComponent() {
	return <EnrollmentsView />;
}
