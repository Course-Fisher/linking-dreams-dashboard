import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "#/components/shared/empty-state";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { organizationKeys } from "../constants";
import { useDeleteRole } from "../mutations";
import { getRolesOptions } from "../queries";
import type { IOrganizationRole } from "../types";
import { RoleFormDialog } from "./role-form-dialog";

const SEED_ROLES = ["instructor-owner", "member"];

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

	if (isLoading) return null;

	return (
		<>
			<Card>
				<CardHeader className="flex items-center justify-between">
					<CardTitle>Roles</CardTitle>
					<Button size="sm" onClick={() => setIsCreateOpen(true)}>
						<PlusIcon /> New role
					</Button>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					{roles && roles.length === 0 && (
						<EmptyState
							title="No roles yet"
							description="Create a role to start inviting team members."
						/>
					)}
					{(roles ?? []).map((role) => (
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
				</CardContent>
			</Card>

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
