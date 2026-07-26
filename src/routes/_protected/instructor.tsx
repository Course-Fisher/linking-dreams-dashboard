import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ModeToggle } from "#/components/mode-toggle";
import {
	FeatureLoadingArt,
	featureGlyphs,
} from "#/components/shared/empty-state-art";
import { LanguageToggle } from "#/components/shared/language-toggle";
import { LoadingState } from "#/components/shared/loading-state";
import { NotFoundView } from "#/components/shared/not-found";
import { Separator } from "#/components/ui/separator";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "#/components/ui/sidebar";
import InstructorSidebar from "#/features/instructor/layout/instructor-sidebar";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { getCurrentOrganizationOptions } from "#/features/instructor/organization/queries";
import { TourOverlay, useTourAutostart } from "#/features/shared/tutorial";
import { useNotificationsStream } from "#/hooks/use-notifications-stream";
import HeaderBreadCrumb from "#/layout/header-breadcrumb";
import { NotificationBell } from "#/layout/notification-bell";
import { authClient } from "#/lib/auth-client";
import { useTranslation } from "#/lib/i18n";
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
	const { t } = useTranslation();
	useNotificationsStream();

	const { data: organization, isLoading: isOrgLoading } = useQuery({
		...getCurrentOrganizationOptions(),
		enabled: !!session?.user,
		retry: false,
	});
	const { data: profile, isLoading: isProfileLoading } = useQuery({
		...getProfileOptions(),
		enabled: !!session?.user,
	});

	const isApproved = profile?.verificationStatus === "approved";
	const isOnboarded = organization?.kind === "instructor" && isApproved;
	const hasInstructorIntent =
		!!profile || session?.user.accountType === "instructor";

	useTourAutostart("instructor", isOnboarded);

	useEffect(() => {
		if (isPending || isOrgLoading || isProfileLoading) return;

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
		isOrgLoading,
		isProfileLoading,
		session,
		isOnboarded,
		hasInstructorIntent,
		navigate,
	]);

	if (isPending || isOrgLoading || isProfileLoading || !session?.user) {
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

	if (!isOnboarded) {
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
		<SidebarProvider>
			<InstructorSidebar
				user={session.user as IUser}
				profileImage={(session.user as IUser).image ?? profile?.profileImage}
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
					<div data-tour="header-tools" className="flex items-center gap-2">
						<LanguageToggle />
						<ModeToggle />
						<NotificationBell userRole="instructor" />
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
