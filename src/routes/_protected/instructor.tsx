import { useQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Outlet,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import { Spinner } from "#/components/ui/spinner";
import InstructorSidebar from "#/features/instructor/layout/instructor-sidebar";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import HeaderBreadCrumb from "#/layout/header-breadcrumb";
import { NotificationBell } from "#/layout/notification-bell";
import { authClient } from "#/lib/auth-client";
import type { IUser } from "../__root";

export const Route = createFileRoute("/_protected/instructor")({
	component: RouteComponent,
	staticData: {
		breadcrumb: "Dashboard",
	},
});

const ONBOARDING_PATH = "/instructor/onboarding";

function RouteComponent() {
	const { data: session, isPending } = authClient.useSession();
	const navigate = useNavigate();
	const location = useLocation();
	useNotificationsStream();

	const { data: profile, isLoading: isProfileLoading } = useQuery({
		...getProfileOptions(),
		enabled: !!session?.user,
	});
	const isOnboarded = profile?.verificationStatus === "approved";
	const isOnboardingRoute = location.pathname.startsWith(ONBOARDING_PATH);

	useEffect(() => {
		if (!isPending && session?.user.role !== "instructor") {
			navigate({ to: "/login", replace: true });
			return;
		}

		if (!isPending && !isProfileLoading && !isOnboarded && !isOnboardingRoute) {
			navigate({ to: ONBOARDING_PATH, replace: true });
		}
	}, [
		isPending,
		isProfileLoading,
		isOnboarded,
		isOnboardingRoute,
		session,
		navigate,
	]);

	if (isPending || isProfileLoading || session?.user.role !== "instructor") {
		return (
			<div className="flex min-h-svh items-center justify-center">
				<Spinner />
			</div>
		);
	}

	if (!isOnboarded && !isOnboardingRoute) {
		return (
			<div className="flex min-h-svh items-center justify-center">
				<Spinner />
			</div>
		);
	}

	return (
		<SidebarProvider>
			<InstructorSidebar
				user={session.user as IUser}
				isOnboarded={isOnboarded}
			/>
			<SidebarInset>
				<header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
					<div className="flex items-center gap-2">
						<SidebarTrigger className="-ml-1" />
						<Separator
							orientation="vertical"
							className="mr-2 data-[orientation=vertical]:h-4"
						/>
						<HeaderBreadCrumb />
					</div>
					<div className="flex items-center gap-2">
						<NotificationBell userRole="instructor" />
					</div>
				</header>
				<div className="flex flex-1 flex-col gap-4 p-4 pt-0">
					<Outlet />
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
