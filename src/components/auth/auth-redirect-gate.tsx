import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import {
	FeatureLoadingArt,
	featureGlyphs,
} from "#/components/shared/empty-state-art";
import { LoadingState } from "#/components/shared/loading-state";
import { Button } from "#/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty";
import type { AuthDestination } from "#/features/shared/organization/use-auth-destination";
import { authClient } from "#/lib/auth-client";
import { CircleAlertIcon } from "lucide-react";

export function NoWorkspaceState({ isError }: { isError: boolean }) {
	const navigate = useNavigate();

	return (
		<Empty className="min-h-[60svh]">
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<CircleAlertIcon />
				</EmptyMedia>
				<EmptyTitle>
					{isError ? "We couldn't load your workspace" : "No workspace yet"}
				</EmptyTitle>
				<EmptyDescription>
					{isError
						? "Your account is signed in, but we couldn't reach the workspace service. Check your connection and try again."
						: "This account isn't attached to a workspace yet. Ask an administrator to invite you, or sign in with a different account."}
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<div className="flex flex-wrap justify-center gap-2">
					{isError && (
						<Button onClick={() => window.location.reload()}>Try again</Button>
					)}
					<Button
						variant="outline"
						onClick={async () => {
							await authClient.signOut();
							navigate({ to: "/login", replace: true });
						}}
					>
						Sign out
					</Button>
				</div>
			</EmptyContent>
		</Empty>
	);
}

export function AuthRedirectGate({
	destination,
	loadingLabel = "Signing you in",
	onUnauthenticated,
}: {
	destination: AuthDestination;
	loadingLabel?: string;
	onUnauthenticated?: () => void;
}) {
	const navigate = useNavigate();
	const to = destination.status === "ready" ? destination.to : null;
	const isUnauthenticated = destination.status === "unauthenticated";

	useEffect(() => {
		if (isUnauthenticated) {
			onUnauthenticated?.();
			return;
		}
		if (!to) return;
		navigate({ href: to, replace: true });
	}, [to, isUnauthenticated, navigate, onUnauthenticated]);

	if (destination.status === "no-workspace") {
		return <NoWorkspaceState isError={destination.isError} />;
	}

	return (
		<div className="flex min-h-[60svh] flex-col">
			<LoadingState
				art={
					<FeatureLoadingArt
						glyph={featureGlyphs.session}
						label={loadingLabel}
					/>
				}
				text={`${loadingLabel}…`}
			/>
		</div>
	);
}
