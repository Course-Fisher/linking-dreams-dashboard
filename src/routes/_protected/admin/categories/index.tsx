import { createFileRoute } from "@tanstack/react-router";
import { CategoriesList } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/admin/categories/")({
	component: CategoriesList,
	staticData: {
		breadcrumb: "Categories",
	},
});
