// dashboard/src/features/admin/organization/mutations.ts
import {
	addMember,
	createRole,
	deleteRole,
	removeMember,
	updateMemberRole,
	updateRole,
} from "./services";

export const useAddMember = (onSuccess?: () => void) => ({
	mutationFn: addMember,
	onSuccess,
});

export const useUpdateMemberRole = (onSuccess?: () => void) => ({
	mutationFn: updateMemberRole,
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
