import { useQuery } from "@tanstack/react-query";
import { MailPlusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { DataTable } from "#/components/shared/table/data-table";
import { Button } from "#/components/ui/button";
import { RolesEmptyArt } from "#/features/shared/organization/components/organization-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { AddMemberDialog } from "../components/add-member-dialog";
import { InviteMemberDialog } from "../components/invite-member-dialog";
import { MembersTable } from "../components/members-table";
import { PendingInvitationsSection } from "../components/pending-invitations-section";
import { RoleFormDialog } from "../components/role-form-dialog";
import { roleColumns, SEED_ROLES } from "../components/roles-columns";
import { getRolesOptions } from "../queries";

export function UsersView() {
	const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
	const [isInviteOpen, setIsInviteOpen] = useState(false);
	const { data: roles } = useQuery(getRolesOptions());
	const canManage = useHasPermission("organization", "manage");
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
							canManage && (
								<>
									<Button
										size="sm"
										variant="outline"
										disabled={hasNoRoles}
										onClick={() => setIsInviteOpen(true)}
									>
										<MailPlusIcon /> Invite
									</Button>
									<Button
										size="sm"
										disabled={hasNoRoles}
										onClick={() => setIsAddMemberOpen(true)}
									>
										<PlusIcon /> Add
									</Button>
								</>
							)
						}
					/>
					<PendingInvitationsSection />
				</div>
			</ListCard>

			{isAddMemberOpen && (
				<AddMemberDialog
					isOpen={isAddMemberOpen}
					onOpenChange={setIsAddMemberOpen}
				/>
			)}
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
	const { data: roles, isLoading } = useQuery(getRolesOptions());
	const canManage = useHasPermission("organization", "manage");
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const customRoles = (roles ?? []).filter(
		(role) => !SEED_ROLES.includes(role.role),
	);

	return (
		<>
			<ListCard
				title="Roles"
				description="Define roles and their permissions for your organization."
				action={
					canManage && (
						<Button size="sm" onClick={() => setIsCreateOpen(true)}>
							<PlusIcon /> New role
						</Button>
					)
				}
				isLoading={isLoading}
				isEmpty={!isLoading && customRoles.length === 0}
				loading={<LoadingState art={<RolesEmptyArt />} text="Loading roles…" />}
				empty={
					<EmptyState
						art={<RolesEmptyArt />}
						title="No custom roles yet, create one to grant scoped access."
					/>
				}
			>
				<DataTable
					columns={roleColumns}
					data={customRoles}
					searchKey="role"
					searchPlaceholder="Search roles..."
				/>
			</ListCard>

			{isCreateOpen && (
				<RoleFormDialog isOpen={isCreateOpen} onOpenChange={setIsCreateOpen} />
			)}
		</>
	);
}
