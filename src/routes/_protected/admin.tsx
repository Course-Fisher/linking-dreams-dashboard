import { useQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Outlet,
	useLocation,
	useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { NotFoundView } from "#/components/shared/not-found";
import { SectionBoundary } from "#/components/shared/section-boundary";
import AdminSidebar from "#/features/admin/layout/admin-sidebar";
import { getCurrentOrganizationOptions } from "#/features/admin/organization/queries";
import { CurrentAccessProvider } from "#/features/shared/organization/current-access-context";
import { MENUS, menuForPath } from "#/features/shared/organization/menus";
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

	const { data: organization, isLoading: isOrgLoading } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});

	const menu = menuForPath(location.pathname);
	const isForbidden =
		!isOrgLoading &&
		!!menu?.resource &&
		!organization?.permissions?.[menu.resource]?.includes(
			menu.navAction ?? "read",
		);
	const isLanding =
		location.pathname === "/admin" || location.pathname === "/admin/";
	const firstPermittedUrl = MENUS.find(
		(candidate) =>
			!!candidate.url &&
			candidate.url !== "/admin" &&
			!!candidate.titleKey &&
			!!candidate.resource &&
			organization?.permissions?.[candidate.resource]?.includes(
				candidate.navAction ?? "read",
			),
	)?.url;

	useEffect(() => {
		if (isForbidden && isLanding && firstPermittedUrl) {
			navigate({ to: firstPermittedUrl, replace: true });
		}
	}, [isForbidden, isLanding, firstPermittedUrl, navigate]);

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
		<CurrentAccessProvider
			value={{
				data: organization,
				isSuccess: !isOrgLoading && !!organization,
				persona: "admin",
			}}
		>
			<RoleShell
				sidebar={<AdminSidebar user={session.user as IUser} />}
				userRole="admin"
			>
				<SectionBoundary>
					{isForbidden ? <NotFoundView homeHref="/admin" /> : <Outlet />}
				</SectionBoundary>
			</RoleShell>
		</CurrentAccessProvider>
	);
}
