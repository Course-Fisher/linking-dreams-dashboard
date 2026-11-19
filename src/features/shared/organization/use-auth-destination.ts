import { useQuery } from "@tanstack/react-query";
import { getInstructorAccessOptions } from "#/features/instructor/access/queries";
import { getCurrentOrganizationOptions } from "#/features/shared/organization/queries";
import { authClient } from "#/lib/auth-client";

export type AuthDestination =
	| { status: "pending" }
	| { status: "unauthenticated" }
	| { status: "ready"; to: string }
	| { status: "no-workspace"; isError: boolean };

export function useAuthDestination(redirect?: string): AuthDestination {
	const {
		data: session,
		isPending: isSessionPending,
		isRefetching: isSessionRefetching,
	} = authClient.useSession();
	const hasSettledSession = !isSessionRefetching && !!session?.user;

	const isApprovedInstructor = session?.user?.role === "instructor";

	const {
		data: organization,
		isPending: isOrgPending,
		isError: isOrgError,
		fetchStatus: orgFetchStatus,
	} = useQuery({
		...getCurrentOrganizationOptions(true),
		enabled: hasSettledSession && !isApprovedInstructor,
		retry: false,
	});

	const {
		data: instructorAccess,
		isPending: isInstructorPending,
		isError: isInstructorError,
		fetchStatus: instructorFetchStatus,
	} = useQuery({
		...getInstructorAccessOptions(true),
		enabled: hasSettledSession,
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
	if (instructorAccess?.hasFullAccess) {
		return { status: "ready", to: redirect ?? "/instructor" };
	}

	if (instructorAccess || session.user.accountType === "instructor") {
		return { status: "ready", to: redirect ?? "/onboarding" };
	}

	return { status: "no-workspace", isError: isOrgError || isInstructorError };
}
