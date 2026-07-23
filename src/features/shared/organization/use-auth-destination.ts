import { useQuery } from "@tanstack/react-query";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

export type AuthDestination =
	| { status: "pending" }
	| { status: "unauthenticated" }
	| { status: "ready"; to: string }
	| { status: "no-workspace"; isError: boolean };

export function useAuthDestination(redirect?: string): AuthDestination {
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();

	const {
		data: organization,
		isPending: isOrgPending,
		isError: isOrgError,
		fetchStatus,
	} = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

	if (isSessionPending) return { status: "pending" };
	if (!session?.user) return { status: "unauthenticated" };

	if (isOrgPending && fetchStatus !== "idle") return { status: "pending" };

	if (organization?.kind === "platform") {
		return { status: "ready", to: redirect ?? "/admin" };
	}
	if (organization?.kind === "instructor") {
		return { status: "ready", to: redirect ?? "/instructor" };
	}

	if (session.user.accountType === "instructor" && !isOrgError) {
		return { status: "ready", to: redirect ?? "/onboarding" };
	}

	return { status: "no-workspace", isError: isOrgError };
}
