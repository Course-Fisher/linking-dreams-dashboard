import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ModeToggle } from "#/components/mode-toggle";
import {
	FeatureLoadingArt,
	featureGlyphs,
} from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { NotFoundView } from "#/components/shared/not-found";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import AdminSidebar from "#/features/admin/layout/admin-sidebar";
import { getCurrentOrganizationOptions } from "#/features/admin/organization/queries";
import { TourOverlay, useTourAutostart } from "#/features/shared/tutorial";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import HeaderBreadCrumb from "#/layout/header-breadcrumb";
import { NotificationBell } from "#/layout/notification-bell";
import { authClient } from "../../lib/auth-client";
import type { IUser } from "../__root";

export const Route = createFileRoute("/_protected/admin")({
	component: RouteComponent,
	notFoundComponent: () => <NotFoundView homeHref="/admin" />,
	staticData: {
		breadcrumb: "Dashboard",
	},
});

function RouteComponent() {
	const { data: session, isPending } = authClient.useSession();
	const navigate = useNavigate();
	useNotificationsStream();

	const { data: organization, isLoading: isOrgLoading } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

	// First-time guided tour, once the admin dashboard is actually accessible.
	useTourAutostart(
		"admin",
		!isPending && !isOrgLoading && organization?.kind === "platform",
	);

	useEffect(() => {
		if (isPending) return;

		if (!session?.user) {
			navigate({ to: "/admin/login", replace: true });
			return;
		}

		if (!session.session.activeOrganizationId) {
			authClient.organization
				.list()
				.then((res) => {
					const platformOrg = res.data?.[0];
					if (platformOrg) {
						authClient.organization.setActive({
							organizationId: platformOrg.id,
						});
					} else {
						navigate({ to: "/admin/login", replace: true });
					}
				})
				.catch(() => {
					// Session likely expired or the request failed — send the user
					// back to login rather than leaving them stuck on the spinner.
					navigate({ to: "/admin/login", replace: true });
				});
			return;
		}

		if (!isOrgLoading && organization?.kind !== "platform") {
			navigate({ to: "/admin/login", replace: true });
		}
	}, [isPending, session, organization, isOrgLoading, navigate]);

	if (
		isPending ||
		isOrgLoading ||
		!session?.user ||
		organization?.kind !== "platform"
	) {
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

	return (
		<SidebarProvider>
			<AdminSidebar user={session.user as IUser} />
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
					<div data-tour="header-tools" className="flex items-center gap-2">
						<ModeToggle />
						<NotificationBell userRole="admin" />
					</div>
				</header>
				<div className="flex h-[calc(100svh-6rem)] min-h-0 flex-col gap-4 overflow-y-auto p-4 pt-0 *:h-full *:min-h-0">
					<Outlet />
				</div>
			</SidebarInset>
			<TourOverlay />
		</SidebarProvider>
	);
}
