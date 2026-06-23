import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import { Input } from "#/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select";
import { Spinner } from "#/components/ui/spinner";
import { organizationKeys } from "../constants";
import { useAddMember } from "../mutations";
import { getRolesOptions } from "../queries";

const addMemberSchema = z.object({
	email: z.string().email("Enter a valid email"),
	role: z.string().min(1, "Select a role"),
});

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
	const addMemberConfig = useAddMember();

	const mutation = useMutation({
		mutationFn: addMemberConfig.mutationFn,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: organizationKeys.members() });
			onOpenChange(false);
		},
	});

	const form = useForm({
		defaultValues: { email: "", role: "member" },
		validators: { onSubmit: addMemberSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<CreateDialogV2
			title="Add team member"
			description="Add an existing user to your team"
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
					<form.Field name="email">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel htmlFor={field.name}>Email</FieldLabel>
									<Input
										id={field.name}
										name={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										placeholder="admin@example.com"
										aria-invalid={isInvalid}
									/>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
					</form.Field>

					<form.Field name="role">
						{(field) => {
							const isInvalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field data-invalid={isInvalid}>
									<FieldLabel>Role</FieldLabel>
									<Select
										value={field.state.value}
										onValueChange={field.handleChange}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select a role" />
										</SelectTrigger>
										<SelectContent>
											{(roles ?? []).map((role) => (
												<SelectItem key={role.id} value={role.role}>
													{role.role}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
									{isInvalid && <FieldError errors={field.state.meta.errors} />}
								</Field>
							);
						}}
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
								Add member
							</Button>
						</div>
					)}
				</form.Subscribe>
			</form>
		</CreateDialogV2>
	);
}
