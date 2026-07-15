import { createFileRoute } from "@tanstack/react-router";
import { getAdminInstructorProfileOptions } from "#/features/admin/instructors/queries";

export const Route = createFileRoute(
	"/_protected/admin/instructors/$instructorId",
)({
	loader: async ({ context, params }) => {
		try {
			const profile = await context.queryClient.ensureQueryData(
				getAdminInstructorProfileOptions(Number(params.instructorId)),
			);
			return { name: profile.user.name };
		} catch {
			return { name: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { name?: string } | undefined)?.name ?? "Teacher",
		],
	},
});
