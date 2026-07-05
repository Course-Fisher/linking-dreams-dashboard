import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { organizationKeys } from "../constants";
import { useDeleteRole } from "../mutations";
import type { IOrganizationRole } from "../types";
import { RoleFormDialog } from "./role-form-dialog";

const SEED_ROLES = ["owner", "member"];

function RoleActionsCell({ role }: { role: IOrganizationRole }) {
	const queryClient = useQueryClient();
	const [isEditOpen, setIsEditOpen] = useState(false);

	const deleteRoleConfig = useDeleteRole();
	const deleteMutation = useMutation({
		mutationFn: deleteRoleConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() }),
	});

	if (SEED_ROLES.includes(role.role)) return null;

	return (
		<>
			<Button variant="ghost" size="icon" onClick={() => setIsEditOpen(true)}>
				<span className="sr-only">Edit role</span>
				<PencilIcon className="size-4" />
			</Button>
			<Button
				variant="ghost"
				size="icon"
				disabled={deleteMutation.isPending}
				onClick={() => deleteMutation.mutate(role.id)}
			>
				<span className="sr-only">Delete role</span>
				<TrashIcon className="size-4" />
			</Button>
			{isEditOpen && (
				<RoleFormDialog
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
					initialValues={role}
				/>
			)}
		</>
	);
}

export const roleColumns: ColumnDef<IOrganizationRole>[] = [
	{
		id: "role",
		accessorKey: "role",
		header: "Role",
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<span className="font-medium">{row.original.role}</span>
				{SEED_ROLES.includes(row.original.role) && (
					<Badge variant="secondary">built-in</Badge>
				)}
			</div>
		),
	},
	{
		id: "permissions",
		header: "Permissions",
		cell: ({ row }) => {
			const count = Object.values(row.original.permission ?? {}).flat().length;
			return (
				<span className="text-muted-foreground">
					{count} permission{count === 1 ? "" : "s"}
				</span>
			);
		},
	},
	{
		id: "actions",
		header: () => <span className="sr-only">Actions</span>,
		cell: ({ row }) => (
			<div className="text-right">
				<RoleActionsCell role={row.original} />
			</div>
		),
	},
];
