import { z } from "zod";
import { useAppForm } from "#/components/form";
import { Button } from "#/components/ui/button";
import { FieldGroup } from "#/components/ui/field";
import { CUSTOMER_CARE_CHANNELS } from "#/features/admin/customer-care/constants";
import {
	useCreateCustomerCareContact,
	useUpdateCustomerCareContact,
} from "#/features/admin/customer-care/mutations";
import type {
	CustomerCareChannel,
	ICustomerCareContact,
} from "#/features/admin/customer-care/types";

const channelValues = CUSTOMER_CARE_CHANNELS.map((c) => c.value) as [
	CustomerCareChannel,
	...CustomerCareChannel[],
];

const schema = z
	.object({
		label: z
			.string()
			.trim()
			.min(1, "Label is required")
			.max(100, "Label must be 100 characters or fewer"),
		channel: z.enum(channelValues, { message: "Choose a channel" }),
		value: z
			.string()
			.trim()
			.min(1, "Contact detail is required")
			.max(255, "Must be 255 characters or fewer"),
		description: z.string().trim(),
		availableHours: z
			.string()
			.trim()
			.max(255, "Hours must be 255 characters or fewer"),
		isActive: z.boolean(),
	})
	.refine(
		(v) =>
			v.channel !== "email" || z.string().email().safeParse(v.value).success,
		{ path: ["value"], message: "Enter a valid email" },
	);

const VALUE_PLACEHOLDER: Record<CustomerCareChannel, string> = {
	phone: "+977 98XXXXXXXX",
	email: "support@example.com",
	whatsapp: "+977 98XXXXXXXX",
	viber: "+977 98XXXXXXXX",
	messenger: "https://m.me/yourpage",
	telegram: "@yourhandle",
	other: "Contact detail",
};

const FORM_ID = "customer-care-contact-form";

interface CustomerCareFormProps {
	initialValues?: ICustomerCareContact;
	onSuccess?: () => void;
	onCancel?: () => void;
}

export function CustomerCareForm({
	initialValues,
	onSuccess,
	onCancel,
}: CustomerCareFormProps) {
	const isEdit = !!initialValues;
	const createMutation = useCreateCustomerCareContact(onSuccess);
	const updateMutation = useUpdateCustomerCareContact(onSuccess);
	const isPending = createMutation.isPending || updateMutation.isPending;

	const form = useAppForm({
		defaultValues: {
			label: initialValues?.label ?? "",
			channel: (initialValues?.channel ?? "phone") as CustomerCareChannel,
			value: initialValues?.value ?? "",
			description: initialValues?.description ?? "",
			availableHours: initialValues?.availableHours ?? "",
			isActive: initialValues?.isActive ?? true,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			const payload = {
				...value,
				label: value.label.trim(),
				value: value.value.trim(),
				description: value.description.trim(),
				availableHours: value.availableHours.trim(),
			};
			if (isEdit) {
				updateMutation.mutate({ id: initialValues.id, payload });
			} else {
				createMutation.mutate(payload);
			}
		},
	});

	return (
		<form
			id={FORM_ID}
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				form.handleSubmit();
			}}
		>
			<FieldGroup>
				<form.AppField name="label">
					{(field) => (
						<field.TextField
							label="Label"
							placeholder="e.g. Payments helpline"
							autoFocus
						/>
					)}
				</form.AppField>

				<div className="grid gap-4 sm:grid-cols-2">
					<form.AppField name="channel">
						{(field) => (
							<field.SelectField
								label="Channel"
								options={[...CUSTOMER_CARE_CHANNELS]}
							/>
						)}
					</form.AppField>
					<form.Subscribe selector={(s) => s.values.channel}>
						{(channel) => (
							<form.AppField name="value">
								{(field) => (
									<field.TextField
										label="Contact detail"
										placeholder={VALUE_PLACEHOLDER[channel]}
									/>
								)}
							</form.AppField>
						)}
					</form.Subscribe>
				</div>

				<form.AppField name="description">
					{(field) => (
						<field.TextareaField
							label="Description"
							placeholder="What students can reach out about"
							rows={3}
						/>
					)}
				</form.AppField>

				<form.AppField name="availableHours">
					{(field) => (
						<field.TextField
							label="Available hours"
							placeholder="Sun-Fri, 9:00 AM - 6:00 PM"
						/>
					)}
				</form.AppField>

				<form.AppField name="isActive">
					{(field) => (
						<field.SwitchField
							title="Active"
							description="Inactive contacts stay hidden from students."
						/>
					)}
				</form.AppField>
			</FieldGroup>

			<form.AppForm>
				<div className="flex justify-end gap-2 pt-6">
					<Button type="button" variant="outline" onClick={onCancel}>
						Cancel
					</Button>
					<form.SubmitButton formId={FORM_ID} isPending={isPending}>
						{isEdit ? "Save" : "Create"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</form>
	);
}
