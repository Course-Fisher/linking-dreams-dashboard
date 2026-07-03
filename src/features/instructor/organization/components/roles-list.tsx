import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { LoadingState } from "#/components/shared/loading-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { RolesEmptyArt } from "#/features/shared/organization/components/organization-illustrations";
import { organizationKeys } from "../constants";
import { useDeleteRole } from "../mutations";
import { getRolesOptions } from "../queries";
import type { IOrganizationRole } from "../types";
import { RoleFormDialog } from "./role-form-dialog";

const SEED_ROLES = ["instructor-owner", "member"];

/** Bare roles list body — no Card frame of its own. The caller (TeamView)
 * supplies the surrounding ListCard so Members/Roles share one card shell. */
export function RolesList() {
	const queryClient = useQueryClient();
	const { data: roles, isLoading } = useQuery(getRolesOptions());
	const [editing, setEditing] = useState<IOrganizationRole | undefined>();
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const deleteRoleConfig = useDeleteRole();
	const deleteMutation = useMutation({
		mutationFn: deleteRoleConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() }),
	});

	return (
		<>
			<div className="flex justify-end">
				<Button size="sm" onClick={() => setIsCreateOpen(true)}>
					<PlusIcon /> New role
				</Button>
			</div>

			{isLoading ? (
				<LoadingState art={<RolesEmptyArt />} text="Loading roles…" />
			) : !roles || roles.length === 0 ? (
				<EmptyState
					art={<RolesEmptyArt />}
					title="No roles yet"
					description="Create a role to start inviting team members."
				/>
			) : (
				<div className="flex flex-col gap-3">
					{roles.map((role) => (
						<div
							key={role.id}
							className="flex items-center justify-between border rounded-lg p-3"
						>
							<div className="flex items-center gap-2">
								<span className="font-medium">{role.role}</span>
								{SEED_ROLES.includes(role.role) && (
									<Badge variant="secondary">built-in</Badge>
								)}
							</div>
							{!SEED_ROLES.includes(role.role) && (
								<div className="flex gap-2">
									<Button
										variant="ghost"
										size="icon"
										onClick={() => setEditing(role)}
									>
										<PencilIcon className="size-4" />
									</Button>
									<Button
										variant="ghost"
										size="icon"
										onClick={() => deleteMutation.mutate(role.id)}
									>
										<TrashIcon className="size-4" />
									</Button>
								</div>
							)}
						</div>
					))}
				</div>
			)}

			{isCreateOpen && (
				<RoleFormDialog isOpen={isCreateOpen} onOpenChange={setIsCreateOpen} />
			)}
			{editing && (
				<RoleFormDialog
					isOpen={!!editing}
					onOpenChange={(open) => !open && setEditing(undefined)}
					initialValues={editing}
				/>
			)}
		</>
	);
}
