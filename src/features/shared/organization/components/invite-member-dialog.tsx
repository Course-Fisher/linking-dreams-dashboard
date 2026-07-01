import { z } from "zod";
import { useAppForm } from "#/components/form";
import { CreateDialogV2 } from "#/components/shared/dialog/create-dialog";
import { EmptyState } from "#/components/shared/empty-state";
import { FieldGroup } from "#/components/ui/field";

const inviteMemberSchema = z.object({
	email: z.string().email("Enter a valid email"),
	role: z.string().min(1, "Select a role"),
});

type InviteMemberValues = z.infer<typeof inviteMemberSchema>;

type ComboboxOption = { label: string; value: string };

const INVITE_MEMBER_FORM_ID = "invite-member-form";

interface InviteMemberDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	/** Roles available in the organization. */
	roleOptions: ComboboxOption[];
	onSubmit: (value: InviteMemberValues) => void;
	isPending?: boolean;
}

export function InviteMemberDialog({
	isOpen,
	onOpenChange,
	roleOptions,
	onSubmit,
	isPending,
}: InviteMemberDialogProps) {
	const form = useAppForm({
		defaultValues: { email: "", role: "member" },
		validators: { onSubmit: inviteMemberSchema },
		onSubmit: async ({ value }) => {
			onSubmit(value);
		},
	});

	return (
		<CreateDialogV2
			title="Invite team member"
			description="Send an email invite — the recipient doesn't need an account yet"
			isOpen={isOpen}
			onOpenChange={onOpenChange}
			modal={false}
		>
			{roleOptions.length === 0 ? (
				<EmptyState
					title="No roles yet"
					description="Create a role before inviting a team member."
				/>
			) : (
				<form
					id={INVITE_MEMBER_FORM_ID}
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
								<field.TextField
									label="Email address"
									placeholder="teammate@example.com"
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
								formId={INVITE_MEMBER_FORM_ID}
								isPending={isPending}
							>
								Send invite
							</form.SubmitButton>
						</div>
					</form.AppForm>
				</form>
			)}
		</CreateDialogV2>
	);
}
