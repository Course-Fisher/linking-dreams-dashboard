import { z } from "zod";
import { useAppForm } from "#/components/form";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { FieldGroup } from "#/components/ui/field";

const addMemberSchema = z.object({
	email: z.string().email("Enter a valid email"),
	role: z.string().min(1, "Select a role"),
});

type AddMemberValues = z.infer<typeof addMemberSchema>;

type ComboboxOption = { label: string; value: string };

const ADD_MEMBER_FORM_ID = "add-member-form";

interface AddMemberDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	/** Existing users who can be added to the team. */
	userOptions: ComboboxOption[];
	/** Roles available in the organization. */
	roleOptions: ComboboxOption[];
	isUsersLoading?: boolean;
	onSubmit: (value: AddMemberValues) => void;
	isPending?: boolean;
}

export function AddMemberDialog({
	isOpen,
	onOpenChange,
	userOptions,
	roleOptions,
	isUsersLoading,
	onSubmit,
	isPending,
}: AddMemberDialogProps) {
	const form = useAppForm({
		defaultValues: { email: "", role: "member" },
		validators: { onSubmit: addMemberSchema },
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	return (
		<CreateDialogV2
			title="Add team member"
			description="Add an existing user to your team"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
		>
			{roleOptions.length === 0 ? (
				<EmptyState
					title="No roles yet"
					description="Create a role before adding a team member."
				/>
			) : (
				<form
					id={ADD_MEMBER_FORM_ID}
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}
					className="flex flex-col gap-6"
				>
					<FieldGroup>
						<form.AppField name="email">
							{(field) => (
								<field.ComboboxField
									label="User"
									items={userOptions}
									placeholder={
										isUsersLoading
											? "Loading users…"
											: "Search by name or email"
									}
									emptyText="No users found"
									isLoading={isUsersLoading}
								/>
							)}
						</form.AppField>

						<form.AppField name="role">
							{(field) => (
								<field.ComboboxField
									label="Role"
									items={roleOptions}
									placeholder="Search a role"
									emptyText="No roles found"
								/>
							)}
						</form.AppField>
					</FieldGroup>

					<form.AppForm>
						<div className="flex justify-end gap-3">
							<form.SubmitButton
								formId={ADD_MEMBER_FORM_ID}
								isPending={isPending}
							>
								Add member
							</form.SubmitButton>
						</div>
					</form.AppForm>
				</form>
			)}
		</CreateDialogV2>
	);
}
