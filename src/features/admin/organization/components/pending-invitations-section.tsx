import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PendingInvitations } from "#/features/shared/organization/components/pending-invitations";
import { organizationKeys } from "../constants";
import { useCancelInvitation } from "../mutations";
import { getInvitationsOptions } from "../queries";

export function PendingInvitationsSection() {
	const queryClient = useQueryClient();
	const { data: invitations, isLoading } = useQuery(getInvitationsOptions());
	const cancelInvitationConfig = useCancelInvitation();

	const mutation = useMutation({
		mutationFn: cancelInvitationConfig.mutationFn,
		onSuccess: () =>
			queryClient.invalidateQueries({
				queryKey: organizationKeys.invitations(),
			}),
	});

	if (isLoading || !invitations) return null;

	return (
		<PendingInvitations
			invitations={invitations}
			onCancel={(invitationId) => mutation.mutate(invitationId)}
			isCancelling={mutation.isPending}
		/>
	);
}
