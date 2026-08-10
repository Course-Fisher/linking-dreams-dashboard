import { useQuery } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { DataTable } from "#/components/shared/table/data-table";
import { Button } from "#/components/ui/button";
import {
	MembersArt,
	RolesEmptyArt,
} from "#/features/shared/organization/components/organization-illustrations";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { MemberFormDialog } from "../components/member-form-dialog";
import { MembersTable } from "../components/members-table";
import { RoleFormDialog } from "../components/role-form-dialog";
import { roleColumns, SEED_ROLES } from "../components/roles-columns";
import { getMembersOptions, getRolesOptions } from "../queries";

export function UsersView() {
	const [isCreateMemberOpen, setIsCreateMemberOpen] = useState(false);
	const { data: roles } = useQuery(getRolesOptions());
	const { isLoading: isMembersLoading } = useQuery(getMembersOptions());
	const canManage = useHasPermission("organization", "manage");
	const hasNoRoles = !(roles ?? []).some(
		(role) => !SEED_ROLES.includes(role.role),
	);

	return (
		<>
			<ListCard
				title="Members"
				description="Manage the members of your organization."
				isLoading={isMembersLoading}
				loading={<LoadingState art={<MembersArt />} text="Loading team…" />}
			>
				<MembersTable
					actions={
						canManage && (
							<Button
								size="sm"
								disabled={hasNoRoles}
								onClick={() => setIsCreateMemberOpen(true)}
							>
								<PlusIcon /> Add member
							</Button>
						)
					}
				/>
			</ListCard>

			{isCreateMemberOpen && (
				<MemberFormDialog
					isOpen={isCreateMemberOpen}
					onOpenChange={setIsCreateMemberOpen}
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
