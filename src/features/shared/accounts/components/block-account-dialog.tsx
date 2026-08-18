import { z } from "zod";
import { useAppForm } from "#/components/form";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { FieldGroup } from "#/components/ui/field";

const FORM_ID = "account-block-form";

const schema = z.object({
	reason: z.string().max(500),
	// "" means indefinite — a blank duration is the common case, so it can't be
	// a validation error.
	expiresInDays: z.string(),
});

interface BlockAccountDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	name: string;
	isPending?: boolean;
	onSubmit: (values: { reason?: string; expiresInDays?: number }) => void;
}

export function BlockAccountDialog({
	isOpen,
	onOpenChange,
	name,
	isPending,
	onSubmit,
}: BlockAccountDialogProps) {
	const form = useAppForm({
		defaultValues: { reason: "", expiresInDays: "" },
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) =>
			onSubmit({
				reason: value.reason.trim() || undefined,
				expiresInDays: value.expiresInDays
					? Number(value.expiresInDays)
					: undefined,
			}),
	});

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Block {name}?</DialogTitle>
					<DialogDescription>
						They're signed out immediately and can't sign in again until
						unblocked. Enrolments, payments and progress are all kept.
					</DialogDescription>
				</DialogHeader>

				<form
					id={FORM_ID}
					onSubmit={(event) => {
						event.preventDefault();
						event.stopPropagation();
						form.handleSubmit();
					}}
				>
					<FieldGroup>
						<form.AppField name="reason">
							{(field) => (
								<field.TextareaField
									label="Reason"
									description="Recorded on the account and shown in the activity log."
									placeholder="e.g. Payment charged back"
								/>
							)}
						</form.AppField>
						<form.AppField name="expiresInDays">
							{(field) => (
								<field.TextField
									label="Expires after"
									type="number"
									suffix="days"
									description="Leave empty to block indefinitely."
								/>
							)}
						</form.AppField>
					</FieldGroup>
				</form>

				<form.AppForm>
					<div className="flex justify-end">
						<form.SubmitButton formId={FORM_ID} isPending={isPending}>
							Block account
						</form.SubmitButton>
					</div>
				</form.AppForm>
			</DialogContent>
		</Dialog>
	);
}
