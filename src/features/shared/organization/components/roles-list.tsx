import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "#/components/ui/card";
import { organizationKeys } from "../constants";
import { useCreateRole, useDeleteRole, useUpdateRole } from "../mutations";
import { getCurrentOrganizationOptions, getRolesOptions } from "../queries";
import type { IOrganizationRole } from "../types";
import { RoleFormDialog } from "./role-form-dialog";

const SEED_ROLES = ["owner", "member"];

export function RolesList() {
	const queryClient = useQueryClient();
	const { data: roles, isLoading } = useQuery(getRolesOptions());
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const resources = organization?.resources ?? [];
	const [editing, setEditing] = useState<IOrganizationRole | undefined>();
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	const deleteRoleConfig = useDeleteRole();
	const deleteMutation = useMutation({
		mutationFn: deleteRoleConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() }),
	});

	const createConfig = useCreateRole();
	const updateConfig = useUpdateRole();
	const saveMutation = useMutation({
		mutationFn: (input: {
			id?: string;
			value: { name: string; permission: Record<string, string[]> };
		}) =>
			input.id
				? updateConfig.mutationFn({
						roleId: input.id,
						payload: { permission: input.value.permission },
					})
				: createConfig.mutationFn(input.value),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() });
			setIsCreateOpen(false);
			setEditing(undefined);
		},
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
				<RoleFormDialog
					isOpen={isCreateOpen}
					onOpenChange={setIsCreateOpen}
					resources={resources}
					isPending={saveMutation.isPending}
					onSubmit={(value) => saveMutation.mutate({ value })}
				/>
			)}
			{editing && (
				<RoleFormDialog
					isOpen={!!editing}
					onOpenChange={(open) => !open && setEditing(undefined)}
					initialValues={editing}
					resources={resources}
					isPending={saveMutation.isPending}
					onSubmit={(value) => saveMutation.mutate({ id: editing.id, value })}
				/>
			)}
		</>
	);
}
