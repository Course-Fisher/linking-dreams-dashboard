import { createFileRoute } from "@tanstack/react-router";
import { CategoriesList } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/admin/categories/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Categories",
	},
});

function RouteComponent() {
	return (
		<CategoriesList
			createTo="/admin/categories/create"
			editTo={(categoryId) => `/admin/categories/${categoryId}/edit`}
		/>
	);
}
