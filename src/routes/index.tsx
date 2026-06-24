import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Spinner } from "#/components/ui/spinner";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/")({
	component: RouteComponent,
});

function RouteComponent() {
	const navigate = useNavigate();
	const { data: session, isPending } = authClient.useSession();

	const { data: organization, isLoading: isOrgLoading } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

	useEffect(() => {
		if (isPending) return;

		if (!session?.user) {
			navigate({ to: "/login", replace: true });
			return;
		}

		if (isOrgLoading) return;

		if (organization?.kind === "platform") {
			navigate({ to: "/admin", replace: true });
		} else if (organization?.kind === "instructor") {
			navigate({ to: "/instructor", replace: true });
		} else {
			navigate({ to: "/login", replace: true });
		}
	}, [isPending, isOrgLoading, session, organization, navigate]);

	return (
		<div className="flex min-h-svh items-center justify-center">
			<Spinner />
		</div>
	);
}
