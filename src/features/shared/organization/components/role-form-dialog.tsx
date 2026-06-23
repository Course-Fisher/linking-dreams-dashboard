import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { Button } from "#/components/ui/button";
import { Checkbox } from "#/components/ui/checkbox";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { organizationKeys } from "../constants";
import { useCreateRole, useUpdateRole } from "../mutations";
import { getCurrentOrganizationOptions } from "../queries";
import { ACTIONS, type IOrganizationRole } from "../types";

const roleSchema = z.object({
	name: z.string().min(1, "Role name is required"),
	permission: z.record(z.string(), z.array(z.string())),
});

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

	const form = useForm({
		defaultValues: {
			name: initialValues?.role ?? "",
			permission: initialValues?.permission ?? ({} as Record<string, string[]>),
		},
		validators: { onSubmit: roleSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<CreateDialogV2
			title={isEdit ? "Edit role" : "New role"}
			description="Choose which actions this role can perform on each resource"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
		>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
				className="flex flex-col gap-6"
			>
				<FieldGroup>
					<form.Field name="name">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Role name</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										disabled={isEdit}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="finance-admin"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="permission">
						{(field) => (
							<div className="flex flex-col gap-3">
								{resources.map((resource) => (
									<Field key={resource}>
										<FieldLabel className="capitalize">{resource}</FieldLabel>
										<div className="flex gap-4">
											{ACTIONS.map((action) => {
												const current = field.state.value[resource] ?? [];
												const checked = current.includes(action);
												const checkboxId = `${resource}-${action}`;
												return (
													<label
														key={action}
														htmlFor={checkboxId}
														className="flex items-center gap-2 text-sm"
													>
														<Checkbox
															id={checkboxId}
															checked={checked}
															onCheckedChange={(value) => {
																const next = value
																	? [...current, action]
																	: current.filter((a) => a !== action);
																field.handleChange({
																	...field.state.value,
																	[resource]: next,
																});
															}}
														/>
														{action}
													</label>
												);
											})}
										</div>
									</Field>
								))}
							</div>
						)}
					</form.Field>
				</FieldGroup>

				<form.Subscribe
					selector={(state) => [state.isSubmitting, state.canSubmit]}
				>
					{([isSubmitting, canSubmit]) => (
						<div className="flex justify-end gap-3">
							<Button
								type="submit"
								disabled={isSubmitting || mutation.isPending || !canSubmit}
							>
								{(isSubmitting || mutation.isPending) && <Spinner />}
								{isEdit ? "Save" : "Create"}
							</Button>
						</div>
					)}
				</form.Subscribe>
			</form>
		</CreateDialogV2>
	);
}
