import {
	createFileRoute,
	Outlet,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import {
	FeatureLoadingArt,
	featureGlyphs,
} from "#/components/shared/empty-state-art";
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
			// Never capture a login URL as the redirect target: this effect can
			// re-fire mid-transition (e.g. right after sign-out) with the login
			// page already in `location`, which would nest redirect params
			// infinitely (/login?redirect=%2Flogin%3Fredirect%3D…).
			const isLoginRoute =
				location.pathname === "/login" || location.pathname === "/admin/login";
			navigate({
				to: isAdminRoute ? "/admin/login" : "/login",
				search: isLoginRoute ? {} : { redirect: location.href },
				replace: true,
			});
		}
	}, [isPending, session, navigate, location]);

	if (isPending || !session?.user) {
		return (
			<div className="flex min-h-svh flex-col">
				<LoadingState
					art={
						<FeatureLoadingArt
							glyph={featureGlyphs.session}
							label="Verifying session"
						/>
					}
					text="Verifying your session…"
				/>
			</div>
		);
	}

	return <Outlet />;
}
