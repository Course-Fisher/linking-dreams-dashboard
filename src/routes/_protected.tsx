import {
	createFileRoute,
	Outlet,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { featureGlyphs } from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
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
			<LoadingState
				className="min-h-svh"
				glyph={featureGlyphs.session}
				label="Verifying session"
				text="Verifying your session…"
			/>
		);
	}

	return <Outlet />;
}
