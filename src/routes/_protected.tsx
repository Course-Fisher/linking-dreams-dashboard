import {
	createFileRoute,
	Outlet,
	useNavigate,
	useRouterState,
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
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const href = useRouterState({ select: (s) => s.location.href });
	const isAuthed = !!session?.user;

	useEffect(() => {
		if (isPending || isAuthed) return;

		const isAdminRoute = pathname.startsWith("/admin");
		const isLoginRoute = pathname === "/login" || pathname === "/admin/login";
		navigate({
			to: isAdminRoute ? "/admin/login" : "/login",
			search: isLoginRoute ? {} : { redirect: href },
			replace: true,
		});
	}, [isPending, isAuthed, navigate, pathname, href]);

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
