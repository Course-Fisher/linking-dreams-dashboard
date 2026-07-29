import {
	createMember,
	createRole,
	deleteRole,
	removeMember,
	setMemberSuspended,
	updateMemberProfile,
	updateMemberRole,
	updateRole,
} from "./services";

export const useCreateMember = (onSuccess?: () => void) => ({
	mutationFn: createMember,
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

export const useSetMemberSuspended = (onSuccess?: () => void) => ({
	mutationFn: setMemberSuspended,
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
