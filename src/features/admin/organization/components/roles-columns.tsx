import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilIcon, TrashIcon } from "lucide-react";
import { useState } from "react";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { organizationKeys } from "../constants";
import { useDeleteRole } from "../mutations";
import { getCurrentOrganizationOptions } from "../queries";
import type { IOrganizationRole } from "../types";
import { RoleFormDialog } from "./role-form-dialog";

const SEED_ROLES = ["owner", "member", "instructor-owner"];

function RoleActionsCell({ role }: { role: IOrganizationRole }) {
	const queryClient = useQueryClient();
	const [isEditOpen, setIsEditOpen] = useState(false);
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const canManage = organization?.resources?.includes("organization") ?? false;

	const deleteRoleConfig = useDeleteRole();
	const deleteMutation = useMutation({
		mutationFn: deleteRoleConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() }),
	});

	if (!canManage || SEED_ROLES.includes(role.role)) return null;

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
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Role" />
		),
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
		accessorFn: (role) => Object.values(role.permission ?? {}).flat().length,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Permissions" />
		),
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
		enableSorting: false,
		cell: ({ row }) => (
			<div className="text-right">
				<RoleActionsCell role={row.original} />
			</div>
		),
	},
];
