import { useQuery } from "@tanstack/react-query";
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
import { NotFoundView } from "#/components/shared/not-found";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import AdminSidebar from "#/features/admin/layout/admin-sidebar";
import { getCurrentOrganizationOptions } from "#/features/admin/organization/queries";
import { menuForPath } from "#/features/shared/organization/menus";
import { usePermissions } from "#/features/shared/organization/use-permission";
import { TourOverlay, useTourAutostart } from "#/features/shared/tutorial";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import HeaderBreadCrumb from "#/layout/header-breadcrumb";
import { HeaderTools } from "#/layout/header-tools";
import { useTranslation } from "#/lib/i18n";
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
	const { t } = useTranslation();
	useNotificationsStream();

	const location = useLocation();
	const { can, isReady } = usePermissions();
	const menu = menuForPath(location.pathname);
	const isForbidden =
		isReady &&
		!!menu?.resource &&
		!can(menu.resource, menu.navAction ?? "read");

	const { data: organization, isLoading: isOrgLoading } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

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
							label={t("session.verifying")}
						/>
					}
					text={t("session.verifyingLong")}
				/>
			</div>
		);
	}

	return (
		<SidebarProvider className="h-svh overflow-hidden">
			<AdminSidebar user={session.user as IUser} />
			<SidebarInset className="min-h-0 overflow-hidden">
				<header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
					<div className="flex items-center gap-2">
						<SidebarTrigger className="-ml-1" />
						<Separator
							orientation="vertical"
							className="mr-2 data-[orientation=vertical]:h-4"
						/>
						<HeaderBreadCrumb />
					</div>
					<HeaderTools userRole="admin" />
				</header>
				<div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 pt-0 *:h-full *:min-h-0">
					{isForbidden ? <NotFoundView homeHref="/admin" /> : <Outlet />}
				</div>
			</SidebarInset>
			<TourOverlay />
		</SidebarProvider>
	);
}
