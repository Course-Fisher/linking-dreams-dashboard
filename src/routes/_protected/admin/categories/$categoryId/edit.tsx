import { createFileRoute } from "@tanstack/react-router";
import { getCategoryOptions } from "#/features/shared/categories/queries";
import { CategoryEditPage } from "#/features/shared/categories/views";

export const Route = createFileRoute(
	"/_protected/admin/categories/$categoryId/edit",
)({
	component: RouteComponent,
	// `categoryId` here is the category's slug (see the categories table's edit
	// links). Prefetch by slug so the breadcrumb reads "Web Development / Edit"
	// instead of showing the raw segment.
	loader: async ({ context, params }) => {
		try {
			const category = await context.queryClient.ensureQueryData(
				getCategoryOptions(params.categoryId),
			);
			return { title: category.title };
		} catch {
			return { title: undefined };
		}
	},
	staticData: {
		breadcrumb: (match) => [
			(match.loaderData as { title?: string } | undefined)?.title ?? "Category",
			"Edit",
		],
	},
});

function RouteComponent() {
	const { categoryId } = Route.useParams();
	return (
		<CategoryEditPage categoryId={categoryId} backTo="/admin/categories" />
	);
}
