import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { InviteMemberDialog as SharedInviteMemberDialog } from "#/features/shared/organization/components/invite-member-dialog";
import { organizationKeys } from "../constants";
import { useInviteMember } from "../mutations";
import { getRolesOptions } from "../queries";

interface InviteMemberDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function InviteMemberDialog({
	isOpen,
	onOpenChange,
}: InviteMemberDialogProps) {
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const inviteMemberConfig = useInviteMember();

	const roleOptions = (roles ?? []).map((role) => ({
		label: role.role,
		value: role.role,
	}));

	const mutation = useMutation({
		mutationFn: inviteMemberConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: organizationKeys.invitations(),
			});
			onOpenChange(false);
		},
	});

	return (
		<SharedInviteMemberDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			roleOptions={roleOptions}
			isPending={mutation.isPending}
			onSubmit={(value) => mutation.mutate(value)}
		/>
	);
}
