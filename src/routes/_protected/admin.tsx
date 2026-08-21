import { useQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Outlet,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { NotFoundView } from "#/components/shared/not-found";
import AdminSidebar from "#/features/admin/layout/admin-sidebar";
import { getCurrentOrganizationOptions } from "#/features/admin/organization/queries";
import { menuForPath } from "#/features/shared/organization/menus";
import { usePermissions } from "#/features/shared/organization/use-permission";
import { useTourAutostart } from "#/features/shared/tutorial";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import { RoleShell } from "#/layout/role-shell";
import { SessionVerifyingState } from "#/layout/session-verifying-state";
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
		return <SessionVerifyingState />;
	}

	return (
		<RoleShell
			sidebar={<AdminSidebar user={session.user as IUser} />}
			userRole="admin"
		>
			{isForbidden ? <NotFoundView homeHref="/admin" /> : <Outlet />}
		</RoleShell>
	);
}
