import { createFileRoute } from "@tanstack/react-router";
import { getCourseModuleOptions } from "#/features/shared/course-modules/queries";
import {
	MODULE_DETAIL_DEFAULT_TAB,
	type ModuleDetailTab,
	moduleDetailSearchSchema,
} from "#/features/shared/course-modules/schema";
import { ModuleDetailPage } from "#/features/shared/course-modules/views";

export const Route = createFileRoute(
	"/_protected/instructor/courses/$courseId/modules/$moduleId",
)({
	validateSearch: (search) => moduleDetailSearchSchema.parse(search),
	loader: async ({ context, params }) => {
		try {
			const courseModule = await context.queryClient.ensureQueryData(
				getCourseModuleOptions("instructor", params.courseId, params.moduleId),
			);
			return { title: courseModule.title };
		} catch {
			return { title: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { title?: string } | undefined)?.title ??
				"Live Class",
		],
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { courseId, moduleId } = Route.useParams();
	const { tab = MODULE_DETAIL_DEFAULT_TAB } = Route.useSearch();
	const navigate = Route.useNavigate();

	return (
		<div className="flex h-full min-h-0 flex-col gap-4 py-4">
			<ModuleDetailPage
				courseId={courseId}
				moduleId={moduleId}
				tab={tab}
				onTabChange={(next: ModuleDetailTab) =>
					navigate({ search: { tab: next }, replace: true })
				}
			/>
		</div>
	);
}
