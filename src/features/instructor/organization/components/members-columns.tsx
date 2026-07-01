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

// Instructor orgs promote their creator to 'instructor-owner', not the
// built-in 'owner' role used by the platform org — see backend
// OrganizationService.assertNotRemovingLastFullAccessMember.
const isManageable = (role: string) => role !== "instructor-owner";

// The instructor-owner effectively administers their own instructor org —
// show "Admin" rather than the raw backend role name.
const roleLabel = (role: string) =>
	role === "instructor-owner" ? "Admin" : role;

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
			<Badge variant="default" className="capitalize">
				{roleLabel(member.role)}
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
