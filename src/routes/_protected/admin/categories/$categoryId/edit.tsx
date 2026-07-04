import { createFileRoute } from "@tanstack/react-router";
import { CategoryEditPage } from "#/features/shared/categories/views";

export const Route = createFileRoute(
	"/_protected/admin/categories/$categoryId/edit",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Edit",
	},
});

function RouteComponent() {
	const { categoryId } = Route.useParams();
	return (
		<CategoryEditPage categoryId={categoryId} backTo="/admin/categories" />
	);
}
