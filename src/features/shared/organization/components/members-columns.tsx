import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontalIcon } from "lucide-react";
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
import { organizationKeys } from "../constants";
import { useRemoveMember, useUpdateMemberRole } from "../mutations";
import { getRolesOptions } from "../queries";
import type { IMember } from "../types";

// Members whose role can't be changed (and who can't be removed) — currently
// the organization owner. Their role is shown as a read-only badge.
const isManageable = (role: string) => role !== "owner";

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
	const updateRoleConfig = useUpdateMemberRole();
	const updateRoleMutation = useMutation({
		mutationFn: updateRoleConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() }),
	});

	if (!isManageable(member.role)) {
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
	const queryClient = useQueryClient();
	const removeMemberConfig = useRemoveMember();
	const removeMemberMutation = useMutation({
		mutationFn: removeMemberConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() }),
	});

	// No available actions for non-manageable members (e.g. the owner).
	if (!isManageable(member.role)) return null;

	return (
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
					<DropdownMenuItem
						variant="destructive"
						onClick={() => removeMemberMutation.mutate(member.id)}
					>
						Remove from team
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

export const memberColumns: ColumnDef<IMember>[] = [
	{
		id: "name",
		accessorFn: (member) => member.user.name,
		header: "Name",
	},
	{
		id: "email",
		accessorFn: (member) => member.user.email,
		header: "Email",
	},
	{
		id: "role",
		header: "Role",
		cell: ({ row }) => <MemberRoleCell member={row.original} />,
	},
	{
		id: "actions",
		header: () => <span className="sr-only">Actions</span>,
		cell: ({ row }) => (
			<div className="text-right">
				<MemberActionsCell member={row.original} />
			</div>
		),
	},
];
