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
import type { AccountAudience } from "../types";

const FORM_ID = "account-password-form";

const schema = z
	.object({
		newPassword: z.string().min(8, "Password must be at least 8 characters"),
		confirmPassword: z.string(),
	})
	.refine((value) => value.newPassword === value.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});

interface PasswordResetDialogProps {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
	name: string;
	audience: AccountAudience;
	isPending?: boolean;
	onSubmit: (newPassword: string) => void;
}

export function PasswordResetDialog({
	isOpen,
	onOpenChange,
	name,
	audience,
	isPending,
	onSubmit,
}: PasswordResetDialogProps) {
	const form = useAppForm({
		defaultValues: { newPassword: "", confirmPassword: "" },
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => onSubmit(value.newPassword),
	});

	return (
		<Dialog open={isOpen} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Reset password for {name}</DialogTitle>
					<DialogDescription>
						No email is sent, hand the new password over yourself.{" "}
						{audience === "member" ? "They are" : "This account is"} signed out
						everywhere as soon as it changes.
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
						<form.AppField name="newPassword">
							{(field) => (
								<field.TextField
									label="New password"
									type="password"
									autoFocus
									placeholder="At least 8 characters"
								/>
							)}
						</form.AppField>
						<form.AppField name="confirmPassword">
							{(field) => (
								<field.TextField label="Confirm password" type="password" />
							)}
						</form.AppField>
					</FieldGroup>
				</form>

				<form.AppForm>
					<div className="flex justify-end">
						<form.SubmitButton formId={FORM_ID} isPending={isPending}>
							Set password
						</form.SubmitButton>
					</div>
				</form.AppForm>
			</DialogContent>
		</Dialog>
	);
}
