import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PendingInvitations } from "#/features/shared/organization/components/pending-invitations";
import { organizationKeys } from "../constants";
import { useCancelInvitation } from "../mutations";
import {
	getCurrentOrganizationOptions,
	getInvitationsOptions,
} from "../queries";

export function PendingInvitationsSection() {
	const queryClient = useQueryClient();
	const { data: invitations, isLoading } = useQuery(getInvitationsOptions());
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const canManage = organization?.resources?.includes("organization") ?? false;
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
			onCancel={
				canManage ? (invitationId) => mutation.mutate(invitationId) : undefined
			}
			isCancelling={mutation.isPending}
		/>
	);
}
