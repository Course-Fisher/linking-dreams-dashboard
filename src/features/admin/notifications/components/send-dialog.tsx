import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FormDialog } from "#/components/shared/dialog/form-dialog";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { FieldGroup } from "#/components/ui/field";
import { useCreateNotification } from "#/features/shared/notifications/mutations";
import type { ICreateNotificationPayload } from "#/features/shared/notifications/schema";
import { getUsersOptions } from "#/features/shared/organization/queries";

const schema = z.object({
	userId: z.string().min(1, "Pick a recipient"),
	type: z.string().min(1),
	message: z.string().min(1, "Message is required").max(500),
});

const TYPE_OPTIONS = [
	{ value: "announcement", label: "Announcement" },
	{ value: "welcome", label: "Welcome" },
	{ value: "review", label: "Review" },
	{ value: "enrollment", label: "Enrollment" },
];

export function SendNotificationDialog({
	isOpen,
	onOpenChange,
}: {
	isOpen: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const { data: users = [] } = useQuery(getUsersOptions());
	const mutation = useCreateNotification();

	const form = useAppForm({
		defaultValues: { userId: "", type: "announcement", message: "" },
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			await mutation.mutateAsync({
				userId: value.userId,
				type: value.type as ICreateNotificationPayload["type"],
				message: value.message,
			});
			onOpenChange(false);
		},
	});

	const userOptions = users.map((user) => ({
		value: user.id,
		label: user.email ? `${user.name} · ${user.email}` : user.name,
	}));

	return (
		<FormDialog
			title="Send a notification"
			description="Delivered immediately to one person's notification bell."
			open={isOpen}
			onOpenChange={onOpenChange}
		>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<Alert variant="info">
						<AlertTitle>One recipient at a time</AlertTitle>
						<AlertDescription>
							Broadcasting to a whole course or the whole platform needs a
							backend endpoint that doesn't exist yet.
						</AlertDescription>
					</Alert>

					<form.AppField name="userId">
						{(field) => (
							<field.ComboboxField
								label="Recipient"
								placeholder="Search people…"
								items={userOptions}
							/>
						)}
					</form.AppField>

					<form.AppField name="type">
						{(field) => (
							<field.SelectField label="Type" options={TYPE_OPTIONS} />
						)}
					</form.AppField>

					<form.AppField name="message">
						{(field) => (
							<field.TextareaField
								label="Message"
								rows={4}
								placeholder="What should they see?"
							/>
						)}
					</form.AppField>

					<form.AppForm>
						<form.SubmitButton className="w-full">Send</form.SubmitButton>
					</form.AppForm>
				</FieldGroup>
			</form>
		</FormDialog>
	);
}
