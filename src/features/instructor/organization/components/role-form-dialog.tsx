import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RoleFormDialog as SharedRoleFormDialog } from "#/features/shared/organization/components/role-form-dialog";
import { organizationKeys } from "../constants";
import { useCreateRole, useUpdateRole } from "../mutations";
import { getCurrentOrganizationOptions } from "../queries";
import type { IOrganizationRole } from "../types";

interface RoleFormDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	initialValues?: IOrganizationRole;
}

export function RoleFormDialog({
	isOpen,
	onOpenChange,
	initialValues,
}: RoleFormDialogProps) {
	const queryClient = useQueryClient();
	const isEdit = !!initialValues;
	const { data: organization } = useQuery(getCurrentOrganizationOptions());
	const resources = organization?.resources ?? [];

	const createConfig = useCreateRole();
	const updateConfig = useUpdateRole();

	const mutation = useMutation({
		mutationFn: isEdit
			? (values: { name: string; permission: Record<string, string[]> }) =>
					updateConfig.mutationFn({
						roleId: initialValues.id,
						payload: { permission: values.permission },
					})
			: createConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.roles() });
			onOpenChange(false);
		},
	});

	return (
		<SharedRoleFormDialog
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			resources={resources}
			initialValues={initialValues}
			isPending={mutation.isPending}
			onSubmit={(value) => mutation.mutate(value)}
		/>
	);
}
