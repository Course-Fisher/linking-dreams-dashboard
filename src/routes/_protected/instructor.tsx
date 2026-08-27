import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { NotFoundView } from "#/components/shared/not-found";
import { getInstructorAccessOptions } from "#/features/instructor/access/queries";
import InstructorSidebar from "#/features/instructor/layout/instructor-sidebar";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { CurrentAccessProvider } from "#/features/shared/organization/current-access-context";
import { useTourAutostart } from "#/features/shared/tutorial";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import { RoleShell } from "#/layout/role-shell";
import { SessionVerifyingState } from "#/layout/session-verifying-state";
import { authClient } from "#/lib/auth-client";
import type { IUser } from "../__root";

export const Route = createFileRoute("/_protected/instructor")({
	component: RouteComponent,
	notFoundComponent: () => <NotFoundView homeHref="/instructor" />,
	staticData: {
		breadcrumb: "Dashboard",
	},
});

const ONBOARDING_PATH = "/onboarding";

function RouteComponent() {
	const { data: session, isPending } = authClient.useSession();
	const navigate = useNavigate();
	useNotificationsStream();

	const { data: access, isLoading: isAccessLoading } = useQuery({
		...getInstructorAccessOptions(true),
		enabled: !!session?.user,
		retry: false,
	});
	const { data: profile, isLoading: isProfileLoading } = useQuery({
		...getProfileOptions(),
		enabled: !!session?.user,
	});

	const isApproved = profile?.verificationStatus === "approved";
	const isOnboarded = !!access?.hasFullAccess && isApproved;
	const hasInstructorIntent =
		!!profile || session?.user.accountType === "instructor";

	useTourAutostart("instructor", isOnboarded);

	useEffect(() => {
		if (isPending || isAccessLoading || isProfileLoading) return;

		if (!session?.user) {
			navigate({ to: "/login", replace: true });
			return;
		}

		if (!isOnboarded && !hasInstructorIntent) {
			navigate({ to: "/login", replace: true });
			return;
		}

		if (!isOnboarded) {
			navigate({ to: ONBOARDING_PATH, replace: true });
		}
	}, [
		isPending,
		isAccessLoading,
		isProfileLoading,
		session,
		isOnboarded,
		hasInstructorIntent,
		navigate,
	]);

	if (isPending || isAccessLoading || isProfileLoading || !session?.user) {
		return <SessionVerifyingState />;
	}

	if (!isOnboarded) {
		return <SessionVerifyingState />;
	}

	return (
		<CurrentAccessProvider
			value={{
				data: access,
				isSuccess: !isAccessLoading && !!access,
				persona: "instructor",
			}}
		>
			<RoleShell
				sidebar={
					<InstructorSidebar
						user={session.user as IUser}
						profileImage={
							(session.user as IUser).image ?? profile?.profileImage
						}
						isOnboarded={isOnboarded}
					/>
				}
				userRole="instructor"
			>
				<Outlet />
			</RoleShell>
		</CurrentAccessProvider>
	);
}
