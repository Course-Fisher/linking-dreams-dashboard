import {
	createFileRoute,
	Outlet,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Spinner } from "#/components/ui/spinner";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/_protected")({
	component: RouteComponent,
});

function RouteComponent() {
	const { data: session, isPending } = authClient.useSession();
	const navigate = useNavigate();
	const location = useLocation();

	useEffect(() => {
		if (!isPending && !session?.user) {
			const isAdminRoute = location.pathname.startsWith("/admin");
			navigate({
				to: isAdminRoute ? "/admin/login" : "/login",
				search: { redirect: location.href },
				replace: true,
			});
		}
	}, [isPending, session, navigate, location]);

	if (isPending || !session?.user) {
		return (
			<div className="flex min-h-svh items-center justify-center">
				<Spinner />
			</div>
		);
	}

	return <Outlet />;
}
