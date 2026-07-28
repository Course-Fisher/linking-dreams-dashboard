import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MemberProfileDialog as SharedMemberProfileDialog } from "#/features/shared/organization/components/member-profile-dialog";
import { organizationKeys } from "../constants";
import { useUpdateMemberProfile } from "../mutations";
import { getMembersOptions, getRolesOptions } from "../queries";
import type { IMember } from "../types";
import { useScopeOptions } from "../use-scope-options";

interface MemberProfileDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	member: IMember;
}

export function MemberProfileDialog({
	isOpen,
	onOpenChange,
	member,
}: MemberProfileDialogProps) {
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const { data: members } = useQuery(getMembersOptions());
	const scopeOptions = useScopeOptions(isOpen);

	const updateConfig = useUpdateMemberProfile();
	const mutation = useMutation({
		mutationFn: updateConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			onOpenChange(false);
		},
	});

	return (
		<SharedMemberProfileDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			member={member}
			roleOptions={(roles ?? []).map((role) => ({
				label: role.role,
				value: role.role,
			}))}
			memberOptions={(members ?? [])
				.filter((candidate) => candidate.id !== member.id)
				.map((candidate) => ({
					label: candidate.user.name || candidate.user.email,
					value: candidate.id,
				}))}
			scopeOptions={scopeOptions}
			isPending={mutation.isPending}
			onSubmit={(payload) => mutation.mutate({ memberId: member.id, payload })}
		/>
	);
}
