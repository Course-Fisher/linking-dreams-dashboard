// dashboard/src/features/admin/organization/components/members-table.tsx
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TrashIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table";
import { organizationKeys } from "../constants";
import { useRemoveMember, useUpdateMemberRole } from "../mutations";
import { getMembersOptions, getRolesOptions } from "../queries";

export function MembersTable() {
	const queryClient = useQueryClient();
	const { data: members, isLoading } = useQuery(getMembersOptions());
	const { data: roles } = useQuery(getRolesOptions());

	const updateRoleConfig = useUpdateMemberRole();
	const updateRoleMutation = useMutation({
		mutationFn: updateRoleConfig.mutationFn,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: organizationKeys.members() }),
	});

	const removeMemberConfig = useRemoveMember();
	const removeMemberMutation = useMutation({
		mutationFn: removeMemberConfig.mutationFn,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: organizationKeys.members() }),
	});

	if (isLoading) return null;

	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>Name</TableHead>
					<TableHead>Email</TableHead>
					<TableHead>Role</TableHead>
					<TableHead className="text-right">Actions</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{(members ?? []).map((member) => (
					<TableRow key={member.id}>
						<TableCell>{member.user.name}</TableCell>
						<TableCell>{member.user.email}</TableCell>
						<TableCell>
							<Select
								value={member.role}
								onValueChange={(role) =>
									updateRoleMutation.mutate({ memberId: member.id, role })
								}
								disabled={member.role === "owner" || updateRoleMutation.isPending}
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
						</TableCell>
						<TableCell className="text-right">
							<Button
								variant="ghost"
								size="icon"
								disabled={member.role === "owner" || removeMemberMutation.isPending}
								onClick={() => removeMemberMutation.mutate(member.id)}
							>
								<TrashIcon className="size-4" />
							</Button>
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
