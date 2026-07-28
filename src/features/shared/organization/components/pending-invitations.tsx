import { XIcon } from "lucide-react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import type { IInvitation } from "../types";

interface PendingInvitationsProps {
	invitations: IInvitation[];
	onCancel?: (invitationId: string) => void;
	isCancelling?: boolean;
}

export function PendingInvitations({
	invitations,
	onCancel,
	isCancelling,
}: PendingInvitationsProps) {
	const pending = invitations.filter((i) => i.status === "pending");
	if (pending.length === 0) return null;

	return (
		<div className="flex flex-col gap-2 border-t pt-4">
			<span className="text-sm font-medium text-muted-foreground">
				Pending invitations
			</span>
			{pending.map((invitation) => (
				<div
					key={invitation.id}
					className="flex items-center justify-between rounded-lg border p-3"
				>
					<div className="flex items-center gap-2">
						<span className="text-sm">{invitation.email}</span>
						<Badge variant="secondary">{invitation.role}</Badge>
					</div>
					{onCancel && (
						<Button
							variant="ghost"
							size="icon"
							disabled={isCancelling}
							onClick={() => onCancel(invitation.id)}
							aria-label={`Cancel invitation for ${invitation.email}`}
						>
							<XIcon className="size-4" />
						</Button>
					)}
				</div>
			))}
		</div>
	);
}
