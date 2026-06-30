import { createFileRoute } from "@tanstack/react-router";
import { CategoriesList } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/instructor/categories/")({
	component: () => <CategoriesList readOnly />,
	staticData: {
		breadcrumb: "Categories",
	},
});
