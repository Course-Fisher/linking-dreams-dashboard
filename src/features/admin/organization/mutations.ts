import {
	addMember,
	cancelInvitation,
	createRole,
	deleteRole,
	inviteMember,
	removeMember,
	updateMemberProfile,
	updateMemberRole,
	updateRole,
} from "./services";

export const useAddMember = (onSuccess?: () => void) => ({
	mutationFn: addMember,
	onSuccess,
});

export const useInviteMember = (onSuccess?: () => void) => ({
	mutationFn: inviteMember,
	onSuccess,
});

export const useCancelInvitation = (onSuccess?: () => void) => ({
	mutationFn: cancelInvitation,
	onSuccess,
});

export const useUpdateMemberRole = (onSuccess?: () => void) => ({
	mutationFn: updateMemberRole,
	onSuccess,
});

export const useUpdateMemberProfile = (onSuccess?: () => void) => ({
	mutationFn: updateMemberProfile,
	onSuccess,
});

export const useRemoveMember = (onSuccess?: () => void) => ({
	mutationFn: removeMember,
	onSuccess,
});

export const useCreateRole = (onSuccess?: () => void) => ({
	mutationFn: createRole,
	onSuccess,
});

export const useUpdateRole = (onSuccess?: () => void) => ({
	mutationFn: updateRole,
	onSuccess,
});

export const useDeleteRole = (onSuccess?: () => void) => ({
	mutationFn: deleteRole,
	onSuccess,
});
