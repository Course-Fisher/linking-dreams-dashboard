import { createFileRoute } from "@tanstack/react-router";
import { CategoriesTable } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/admin/categories/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Categories",
	},
});

function RouteComponent() {
	return (
		<CategoriesTable
			createTo="/admin/categories/create"
			editTo={(categoryId) => `/admin/categories/${categoryId}/edit`}
		/>
	);
}
