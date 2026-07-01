import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import * as z from "zod";

import { AuthErrorAlert } from "#/components/auth/auth-error-alert";
import { AuthFormHeader } from "#/components/auth/auth-split-layout";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
import { authClient } from "#/lib/auth-client";

const searchSchema = z.object({
	id: z.string().optional(),
});

export const Route = createFileRoute("/_auth/accept-invite")({
	validateSearch: (search) => searchSchema.parse(search),
	component: AcceptInvitePage,
});

function AcceptInvitePage() {
	const navigate = useNavigate();
	const { id } = Route.useSearch();
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();
	const [error, setError] = useState<string | null>(null);
	const [isAccepting, setIsAccepting] = useState(false);
	const [accepted, setAccepted] = useState(false);

	useEffect(() => {
		if (!id || !session?.user || accepted || isAccepting) return;

		setIsAccepting(true);
		authClient.organization
			.acceptInvitation({ invitationId: id })
			.then(({ error: acceptError }) => {
				if (acceptError) {
					setError(acceptError.message ?? "Could not accept invitation");
					return;
				}
				setAccepted(true);
			})
			.finally(() => setIsAccepting(false));
	}, [id, session, accepted, isAccepting]);

	useEffect(() => {
		if (!accepted) return;
		const timeout = setTimeout(() => navigate({ to: "/login" }), 1500);
		return () => clearTimeout(timeout);
	}, [accepted, navigate]);

	if (!id) {
		return (
			<AuthFormHeader
				kicker="Invitation"
				title="Invalid invitation link"
				description="This invite link is missing its invitation ID."
			/>
		);
	}

	if (isSessionPending) {
		return (
			<div className="flex justify-center py-8">
				<Spinner />
			</div>
		);
	}

	if (!session?.user) {
		return (
			<>
				<AuthFormHeader
					kicker="Invitation"
					title="Sign in to accept"
					description="Log in or create an account with the email this invite was sent to, then come back to this link."
				/>
				<div className="flex flex-col gap-3">
					<Button asChild className="w-full">
						<Link to="/login">Sign in</Link>
					</Button>
					<Button asChild variant="outline" className="w-full">
						<Link to="/signup">Create an account</Link>
					</Button>
				</div>
			</>
		);
	}

	if (accepted) {
		return (
			<AuthFormHeader
				kicker="Invitation"
				title="Invitation accepted"
				description="You've joined the team. Redirecting you to sign in…"
			/>
		);
	}

	return (
		<>
			<AuthFormHeader
				kicker="Invitation"
				title={isAccepting ? "Accepting invitation…" : "Accept invitation"}
				description="Joining the team you were invited to."
			/>
			{error && (
				<AuthErrorAlert title="Couldn't accept invite" message={error} />
			)}
			{isAccepting && (
				<div className="flex justify-center py-4">
					<Spinner />
				</div>
			)}
		</>
	);
}
