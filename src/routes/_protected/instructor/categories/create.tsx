import { createFileRoute } from "@tanstack/react-router";
import { CategoryCreatePage } from "#/features/shared/categories/views";

export const Route = createFileRoute(
	"/_protected/instructor/categories/create",
)({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Create Category",
	},
});

function RouteComponent() {
	return <CategoryCreatePage backTo="/instructor/categories" />;
}
