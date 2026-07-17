import { createFileRoute } from "@tanstack/react-router";
import { getInstructorStudentDetailOptions } from "#/features/instructor/students/detail-queries";
import { StudentDetailView } from "#/features/instructor/students/views/detail";

export const Route = createFileRoute(
	"/_protected/instructor/students/$studentId",
)({
	component: RouteComponent,
	// Prefetch the student so the breadcrumb shows their name, not the raw id.
	loader: async ({ context, params }) => {
		try {
			const detail = await context.queryClient.ensureQueryData(
				getInstructorStudentDetailOptions(params.studentId),
			);
			return { name: detail.student.name };
		} catch {
			return { name: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { name?: string } | undefined)?.name ?? "Student",
		],
	},
});

function RouteComponent() {
	const { studentId } = Route.useParams();
	return <StudentDetailView studentId={studentId} />;
}
