import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { PencilIcon, StethoscopeIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { RoleViewDialog } from "#/features/shared/organization/components/role-view-dialog";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { organizationKeys } from "../constants";
import { useDeleteRole } from "../mutations";
import type { IOrganizationRole } from "../types";
import { RoleFormDialog } from "./role-form-dialog";
import { RoleScopeDiagnosticDialog } from "./role-scope-diagnostic-dialog";

export const SEED_ROLES = ["owner", "member", "instructor-owner"];

function RoleActionsCell({ role }: { role: IOrganizationRole }) {
	const queryClient = useQueryClient();
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isDeleteOpen, setIsDeleteOpen] = useState(false);
	const [isCheckOpen, setIsCheckOpen] = useState(false);
	const canManage = useHasPermission("organization", "manage");

	const deleteRoleConfig = useDeleteRole();
	const deleteMutation = useMutation({
		mutationFn: deleteRoleConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() });
			setIsDeleteOpen(false);
		},
	});

	if (!canManage || SEED_ROLES.includes(role.role)) return null;

	return (
		<div className="flex shrink-0 items-center justify-end gap-0.5">
			<IconAction
				label={`Check ${role.role} access`}
				tooltip="Check access"
				onClick={() => setIsCheckOpen(true)}
			>
				<StethoscopeIcon />
			</IconAction>
			<IconAction
				label={`Edit ${role.role}`}
				tooltip="Edit"
				onClick={() => setIsEditOpen(true)}
			>
				<PencilIcon />
			</IconAction>
			<IconAction
				label={`Delete ${role.role}`}
				tooltip="Delete"
				destructive
				onClick={() => setIsDeleteOpen(true)}
			>
				<Trash2Icon />
			</IconAction>
			{isCheckOpen && (
				<RoleScopeDiagnosticDialog
					roleId={role.id}
					roleName={role.role}
					isOpen={isCheckOpen}
					onOpenChange={setIsCheckOpen}
				/>
			)}
			{isEditOpen && (
				<RoleFormDialog
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
					initialValues={role}
				/>
			)}
			{isDeleteOpen && (
				<DeleteDialog
					title={`Delete the “${role.role}” role?`}
					description="Members holding this role lose every permission it granted, immediately. This cannot be undone."
					isOpen={isDeleteOpen}
					onOpenChange={setIsDeleteOpen}
					isPending={deleteMutation.isPending}
					onConfirm={() => deleteMutation.mutate(role.id)}
				/>
			)}
		</div>
	);
}

function RoleNameCell({ role }: { role: IOrganizationRole }) {
	const [isViewOpen, setIsViewOpen] = useState(false);

	return (
		<>
			<button
				type="button"
				className="text-left font-medium hover:underline"
				onClick={() => setIsViewOpen(true)}
			>
				{role.role}
			</button>
			{isViewOpen && (
				<RoleViewDialog
					isOpen={isViewOpen}
					onOpenChange={setIsViewOpen}
					role={role}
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
		enableSorting: false,
		cell: ({ row }) => <RoleNameCell role={row.original} />,
	},
	{
		id: "permissions",
		accessorFn: (role) => Object.values(role.permission ?? {}).flat().length,
		header: "Permissions",
		enableSorting: false,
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
		cell: ({ row }) => <RoleActionsCell role={row.original} />,
	},
];
