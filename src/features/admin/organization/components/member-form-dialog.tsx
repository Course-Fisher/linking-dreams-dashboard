import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MemberFormDialog as SharedMemberFormDialog } from "#/features/shared/organization/components/member-form-dialog";
import { organizationKeys } from "../constants";
import { useCreateMember, useUpdateMemberProfile } from "../mutations";
import { getMembersOptions, getRolesOptions } from "../queries";
import type { IMember } from "../types";
import { SEED_ROLES } from "./roles-columns";

interface MemberFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	member?: IMember;
}

export function MemberFormDialog({
	isOpen,
	onOpenChange,
	member,
}: MemberFormDialogProps) {
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const { data: members } = useQuery(getMembersOptions());

	const createConfig = useCreateMember();
	const updateConfig = useUpdateMemberProfile();

	const mutation = useMutation({
		mutationFn: async (value: {
			name: string;
			email: string;
			username?: string;
			password: string;
			designation?: string;
			department?: string;
			lineManagerId?: string | null;
			role: string;
		}) => {
			if (member) {
				return updateConfig.mutationFn({
					memberId: member.id,
					payload: {
						username:
							value.username && value.username !== member.username
								? value.username
								: undefined,
						designation: value.designation,
						department: value.department,
						lineManagerId: value.lineManagerId,
						role: value.role,
					},
				});
			}
			return createConfig.mutationFn({
				name: value.name,
				email: value.email,
				username: value.username ?? "",
				password: value.password,
				role: value.role,
				designation: value.designation,
				department: value.department,
				lineManagerId: value.lineManagerId ?? undefined,
			});
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			onOpenChange(false);
		},
	});

	return (
		<SharedMemberFormDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			member={member}
			roleOptions={(roles ?? [])
				.filter((role) => !SEED_ROLES.includes(role.role))
				.map((role) => ({
					label: role.role,
					value: role.role,
				}))}
			memberOptions={(members ?? [])
				.filter((candidate) => candidate.id !== member?.id)
				.map((candidate) => ({
					label: candidate.user.name || candidate.user.email,
					value: candidate.id,
				}))}
			isPending={mutation.isPending}
			onSubmit={(value) => mutation.mutate(value)}
		/>
	);
}
