import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AuthSplitLayout } from "#/components/auth/auth-split-layout";

export const Route = createFileRoute("/_auth")({
	head: () => ({
		links: [
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..600&family=Fraunces:ital,opsz,wght@1,9..144,400..500&display=swap",
			},
		],
	}),
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<AuthSplitLayout>
			<Outlet />
		</AuthSplitLayout>
	);
}
