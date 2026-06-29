import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AddMemberDialog as SharedAddMemberDialog } from "#/features/shared/organization/components/add-member-dialog";
import { organizationKeys } from "../constants";
import { useAddMember } from "../mutations";
import {
	getMembersOptions,
	getRolesOptions,
	getUsersOptions,
} from "../queries";

interface AddMemberDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AddMemberDialog({
	isOpen,
	onOpenChange,
}: AddMemberDialogProps) {
	const queryClient = useQueryClient();
	const { data: roles } = useQuery(getRolesOptions());
	const { data: users, isLoading: isUsersLoading } = useQuery(
		getUsersOptions(),
	);
	const { data: members } = useQuery(getMembersOptions());
	const addMemberConfig = useAddMember();

	// Offer only users who aren't already on the team.
	const memberEmails = new Set((members ?? []).map((m) => m.user.email));
	const userOptions = (users ?? [])
		.filter((u) => u.email && !memberEmails.has(u.email))
		.map((u) => ({
			label: u.name ? `${u.name} (${u.email})` : u.email,
			value: u.email,
		}));

	const roleOptions = (roles ?? []).map((role) => ({
		label: role.role,
		value: role.role,
	}));

	const mutation = useMutation({
		mutationFn: addMemberConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			onOpenChange(false);
		},
	});

	return (
		<SharedAddMemberDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			userOptions={userOptions}
			roleOptions={roleOptions}
			isUsersLoading={isUsersLoading}
			isPending={mutation.isPending}
			onSubmit={(value) => mutation.mutate(value)}
		/>
	);
}
