import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { BanIcon, PencilIcon, Trash2Icon, UserCheckIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { AccountActions } from "#/features/shared/accounts/components/account-actions";
import { IconAction } from "#/features/shared/courses/components/row-actions";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { organizationKeys } from "../constants";
import {
	useRemoveMember,
	useSetMemberSuspended,
	useUpdateMemberRole,
} from "../mutations";
import { getRolesOptions } from "../queries";
import type { IMember } from "../types";
import { MemberFormDialog } from "./member-form-dialog";

const isManageable = (role: string) => role !== "owner";

function useCanManageOrg() {
	return useHasPermission("organization", "manage");
}

const roleBadgeVariant = (
	role: string,
): React.ComponentProps<typeof Badge>["variant"] => {
	switch (role) {
		case "owner":
			return "default";
		case "admin":
			return "secondary";
		default:
			return "outline";
	}
};

function MemberRoleCell({ member }: { member: IMember }) {
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const canManage = useCanManageOrg();
	const updateRoleConfig = useUpdateMemberRole();
	const updateRoleMutation = useMutation({
		mutationFn: updateRoleConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() }),
	});

	if (!canManage || !isManageable(member.role)) {
		return (
			<Badge variant={roleBadgeVariant(member.role)} className="capitalize">
				{member.role}
			</Badge>
		);
	}

	return (
		<Select
			value={member.role}
			onValueChange={(role) =>
				updateRoleMutation.mutate({ memberId: member.id, role })
			}
			disabled={updateRoleMutation.isPending}
		>
			<SelectTrigger className="w-40">
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				{(roles ?? []).map((role) => (
					<SelectItem key={role.id} value={role.role}>
						{role.role}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}

function MemberActionsCell({ member }: { member: IMember }) {
	const [isEditOpen, setIsEditOpen] = useState(false);
	const [isRemoveOpen, setIsRemoveOpen] = useState(false);
	const [isSuspendOpen, setIsSuspendOpen] = useState(false);
	const queryClient = useQueryClient();
	const canManage = useCanManageOrg();

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: organizationKeys.members() });

	const removeMemberConfig = useRemoveMember();
	const removeMemberMutation = useMutation({
		mutationFn: removeMemberConfig.mutationFn,
		onSuccess: () => {
			invalidate();
			setIsRemoveOpen(false);
		},
	});

	const suspendConfig = useSetMemberSuspended();
	const suspendMutation = useMutation({
		mutationFn: suspendConfig.mutationFn,
		onSuccess: () => {
			invalidate();
			setIsSuspendOpen(false);
		},
	});

	if (!canManage || !isManageable(member.role)) return null;

	const label = member.user.name || member.user.email;

	return (
		<div className="flex shrink-0 items-center justify-end gap-0.5">
			<IconAction
				label={`Edit ${label}`}
				tooltip="Edit"
				onClick={() => setIsEditOpen(true)}
			>
				<PencilIcon />
			</IconAction>

			<IconAction
				label={member.suspended ? `Restore ${label}` : `Suspend ${label}`}
				tooltip={member.suspended ? "Restore" : "Suspend"}
				onClick={() =>
					member.suspended
						? suspendMutation.mutate({
								memberId: member.id,
								suspended: false,
							})
						: setIsSuspendOpen(true)
				}
				isPending={suspendMutation.isPending}
				disabled={suspendMutation.isPending}
			>
				{member.suspended ? <UserCheckIcon /> : <BanIcon />}
			</IconAction>

			<IconAction
				label={`Remove ${label}`}
				tooltip="Remove"
				destructive
				onClick={() => setIsRemoveOpen(true)}
			>
				<Trash2Icon />
			</IconAction>

			<AccountActions
				audience="member"
				userId={member.userId}
				name={label}
				onChanged={invalidate}
				hideBlock
			/>

			{isEditOpen && (
				<MemberFormDialog
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
					member={member}
				/>
			)}
			{isSuspendOpen && (
				<DeleteDialog
					title={`Suspend ${label}?`}
					description="They're signed out immediately and can't sign in again until restored. Their role, profile and history are kept."
					confirmLabel="Suspend"
					isOpen={isSuspendOpen}
					onOpenChange={setIsSuspendOpen}
					isPending={suspendMutation.isPending}
					onConfirm={() =>
						suspendMutation.mutate({ memberId: member.id, suspended: true })
					}
				/>
			)}
			{isRemoveOpen && (
				<DeleteDialog
					title={`Remove ${label}?`}
					description="They lose access to this organization immediately, along with their staff profile. Their user account is not deleted, suspend instead if you only want to block sign-in."
					confirmLabel="Remove"
					isOpen={isRemoveOpen}
					onOpenChange={setIsRemoveOpen}
					isPending={removeMemberMutation.isPending}
					onConfirm={() => removeMemberMutation.mutate(member.id)}
				/>
			)}
		</div>
	);
}

export const memberColumns: ColumnDef<IMember>[] = [
	{
		id: "name",
		accessorFn: (member) => member.user.name,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
	},
	{
		id: "email",
		accessorFn: (member) => member.user.email,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Email" />
		),
	},
	{
		id: "designation",
		accessorFn: (member) => member.designation ?? "-",
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Designation" />
		),
	},
	{
		id: "role",
		accessorFn: (member) => member.role,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Role" />
		),
		cell: ({ row }) => <MemberRoleCell member={row.original} />,
	},
	{
		id: "status",
		accessorFn: (member) => (member.suspended ? "Suspended" : "Active"),
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		cell: ({ row }) =>
			row.original.suspended ? (
				<Badge variant="destructive">Suspended</Badge>
			) : (
				<Badge variant="outline">Active</Badge>
			),
	},
	{
		id: "actions",
		header: () => <span className="sr-only">Actions</span>,
		enableSorting: false,
		cell: ({ row }) => <MemberActionsCell member={row.original} />,
	},
];
