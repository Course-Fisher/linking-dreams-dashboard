import { createFileRoute } from "@tanstack/react-router";
import { CategoriesTable } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/instructor/categories/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Categories",
	},
});

function RouteComponent() {
	return (
		<CategoriesTable
			createTo="/instructor/categories/create"
			editTo={(categoryId) => `/instructor/categories/${categoryId}/edit`}
		/>
	);
}
