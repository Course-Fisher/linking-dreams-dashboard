import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontalIcon } from "lucide-react";
import { useState } from "react";
import { DeleteDialog } from "#/components/shared/dialog/delete-dialog";
import { DataTableColumnHeader } from "#/components/shared/table/column-header";
import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { organizationKeys } from "../constants";
import { useRemoveMember, useUpdateMemberRole } from "../mutations";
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
	const queryClient = useQueryClient();
	const canManage = useCanManageOrg();
	const removeMemberConfig = useRemoveMember();
	const removeMemberMutation = useMutation({
		mutationFn: removeMemberConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			setIsRemoveOpen(false);
		},
	});

	if (!canManage || !isManageable(member.role)) return null;

	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger asChild>
					<Button
						variant="ghost"
						size="icon"
						disabled={removeMemberMutation.isPending}
					>
						<span className="sr-only">Open menu</span>
						<MoreHorizontalIcon />
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuLabel>Actions</DropdownMenuLabel>
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={() => setIsEditOpen(true)}>
							Edit details & access
						</DropdownMenuItem>
						<DropdownMenuItem
							variant="destructive"
							onClick={() => setIsRemoveOpen(true)}
						>
							Remove from team
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
			{isEditOpen && (
				<MemberFormDialog
					isOpen={isEditOpen}
					onOpenChange={setIsEditOpen}
					member={member}
				/>
			)}
			{isRemoveOpen && (
				<DeleteDialog
					title={`Remove ${member.user.name || member.user.email}?`}
					description="They lose access to this organization immediately, along with their staff profile and course scope. Their user account is not deleted."
					confirmLabel="Remove"
					isOpen={isRemoveOpen}
					onOpenChange={setIsRemoveOpen}
					isPending={removeMemberMutation.isPending}
					onConfirm={() => removeMemberMutation.mutate(member.id)}
				/>
			)}
		</>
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
		id: "actions",
		header: () => <span className="sr-only">Actions</span>,
		enableSorting: false,
		cell: ({ row }) => (
			<div className="text-right">
				<MemberActionsCell member={row.original} />
			</div>
		),
	},
];
