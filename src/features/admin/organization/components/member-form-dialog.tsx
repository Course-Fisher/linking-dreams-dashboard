import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { setAccountPassword } from "#/features/shared/accounts/services";
import { MemberFormDialog as SharedMemberFormDialog } from "#/features/shared/organization/components/member-form-dialog";
import { organizationKeys } from "../constants";
import { useCreateMember, useUpdateMemberProfile } from "../mutations";
import { getRolesOptions } from "../queries";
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

	const createConfig = useCreateMember();
	const updateConfig = useUpdateMemberProfile();

	const mutation = useMutation({
		mutationFn: async (value: {
			name: string;
			username?: string;
			password: string;
			role: string;
		}) => {
			if (member) {
				await updateConfig.mutationFn({
					memberId: member.id,
					payload: {
						name:
							value.name && value.name !== member.user.name
								? value.name
								: undefined,
						username:
							value.username && value.username !== member.username
								? value.username
								: undefined,
						role: value.role,
					},
				});
				if (value.password) {
					await setAccountPassword("member", {
						userId: member.userId,
						newPassword: value.password,
					});
				}
				return;
			}
			return createConfig.mutationFn({
				name: value.name,
				username: value.username ?? "",
				password: value.password,
				role: value.role,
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
			isPending={mutation.isPending}
			onSubmit={(value) => mutation.mutate(value)}
		/>
	);
}
