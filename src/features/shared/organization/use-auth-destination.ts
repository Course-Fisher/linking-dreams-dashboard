import { useQuery } from "@tanstack/react-query";
import { getCurrentOrganizationOptions as getInstructorAccessOptions } from "#/features/instructor/organization/queries";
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
		fetchStatus: orgFetchStatus,
	} = useQuery({
		...getCurrentOrganizationOptions(true),
		enabled: !!session?.user,
		retry: false,
	});

	const {
		data: instructorAccess,
		isPending: isInstructorPending,
		isError: isInstructorError,
		fetchStatus: instructorFetchStatus,
	} = useQuery({
		...getInstructorAccessOptions(true),
		enabled: !!session?.user,
		retry: false,
	});

	if (isSessionPending) return { status: "pending" };
	if (!session?.user) return { status: "unauthenticated" };

	if (
		(isOrgPending && orgFetchStatus !== "idle") ||
		(isInstructorPending && instructorFetchStatus !== "idle")
	) {
		return { status: "pending" };
	}

	if (organization?.kind === "platform") {
		return { status: "ready", to: redirect ?? "/admin" };
	}
	if (instructorAccess?.kind === "instructor") {
		return { status: "ready", to: redirect ?? "/instructor" };
	}

	if (session.user.accountType === "instructor") {
		return { status: "ready", to: redirect ?? "/onboarding" };
	}

	return { status: "no-workspace", isError: isOrgError || isInstructorError };
}
