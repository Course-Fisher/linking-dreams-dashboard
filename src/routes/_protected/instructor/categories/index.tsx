import { createFileRoute } from "@tanstack/react-router";
import { CategoriesTable } from "#/features/shared/categories/views";

export const Route = createFileRoute("/_protected/instructor/categories/")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Categories",
	},
});

function RouteComponent() {
	// No `editTo`: instructors can read and create categories but not edit or
	// delete them, so the table renders without the actions column.
	return <CategoriesTable createTo="/instructor/categories/create" />;
}
