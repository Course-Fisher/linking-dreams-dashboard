import { useQuery } from "@tanstack/react-query";
import { MailPlusIcon } from "lucide-react";
import { useState } from "react";
import { ListCard } from "#/components/shared/list-card";
import { Button } from "#/components/ui/button";
import { InviteMemberDialog } from "../components/invite-member-dialog";
import { MembersTable } from "../components/members-table";
import { PendingInvitationsSection } from "../components/pending-invitations-section";
import { RolesList } from "../components/roles-list";
import { getRolesOptions } from "../queries";

export function MembersView() {
	const [isInviteOpen, setIsInviteOpen] = useState(false);
	const { data: roles } = useQuery(getRolesOptions());
	const hasNoRoles = !roles || roles.length === 0;

	return (
		<>
			<ListCard
				title="Members"
				description="Manage the members of your organization."
			>
				<div className="flex flex-col gap-4">
					<MembersTable
						actions={
							<Button
								size="sm"
								disabled={hasNoRoles}
								onClick={() => setIsInviteOpen(true)}
							>
								<MailPlusIcon /> Invite by email
							</Button>
						}
					/>
					<PendingInvitationsSection />
				</div>
			</ListCard>

			{isInviteOpen && (
				<InviteMemberDialog
					isOpen={isInviteOpen}
					onOpenChange={setIsInviteOpen}
				/>
			)}
		</>
	);
}

export function RolesView() {
	return (
		<ListCard
			title="Roles"
			description="Define roles and their permissions for your organization."
		>
			<div className="flex flex-col gap-4">
				<RolesList />
			</div>
		</ListCard>
	);
}
