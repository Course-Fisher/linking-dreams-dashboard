import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { AuthRedirectGate } from "#/components/auth/auth-redirect-gate";
import { useAuthDestination } from "#/features/shared/organization/use-auth-destination";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	const navigate = useNavigate();
	const destination = useAuthDestination();

	const toLogin = useCallback(
		() => navigate({ to: "/login", replace: true }),
		[navigate],
	);

	return (
		<AuthRedirectGate
			destination={destination}
			loadingLabel="Signing you in"
			onUnauthenticated={toLogin}
		/>
	);
}
