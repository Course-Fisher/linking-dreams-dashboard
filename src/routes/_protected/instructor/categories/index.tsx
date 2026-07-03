import { createFileRoute } from "@tanstack/react-router";
import { CategoriesList } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/instructor/categories/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Categories",
	},
});

function RouteComponent() {
	return <CategoriesList createTo="/instructor/categories/create" readOnly />;
}
