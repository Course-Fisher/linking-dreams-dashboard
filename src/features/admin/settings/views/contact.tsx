import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { LoadingState } from "#/components/shared/loading-state";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import { SettingsLoadingArt } from "#/features/admin/settings/components/settings-illustrations";
import { useUpdateSettings } from "#/features/admin/settings/mutations";
import { getSettingsOptions } from "#/features/admin/settings/queries";
import type { IAppSettings } from "#/features/admin/settings/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

const urlOrEmpty = z
	.string()
	.trim()
	.refine((v) => v === "" || z.string().url().safeParse(v).success, {
		message: "Enter a valid URL",
	});

const contactSchema = z.object({
	supportEmail: z
		.string()
		.trim()
		.refine((v) => v === "" || z.string().email().safeParse(v).success, {
			message: "Enter a valid email",
		}),
	contactPhone: z
		.string()
		.trim()
		.max(50, "Phone must be 50 characters or fewer"),
	supportWhatsapp: z
		.string()
		.trim()
		.max(50, "WhatsApp must be 50 characters or fewer"),
	contactAddress: z.string().trim(),
	contactHours: z
		.string()
		.trim()
		.max(255, "Hours must be 255 characters or fewer"),
	mapUrl: urlOrEmpty,
});

const FORM_ID = "contact-info-form";

function ContactForm({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");

	const form = useAppForm({
		defaultValues: {
			supportEmail: settings.supportEmail ?? "",
			contactPhone: settings.contactPhone ?? "",
			supportWhatsapp: settings.supportWhatsapp ?? "",
			contactAddress: settings.contactAddress ?? "",
			contactHours: settings.contactHours ?? "",
			mapUrl: settings.mapUrl ?? "",
		},
		validators: { onSubmit: contactSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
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
			<fieldset disabled={!canUpdate} className="contents">
				<FieldSet>
					<FieldLegend>Contact information</FieldLegend>
					<FieldGroup>
						<div className="grid gap-4 sm:grid-cols-2">
							<form.AppField name="supportEmail">
								{(field) => (
									<field.TextField
										label="Support email"
										type="email"
										placeholder="support@example.com"
									/>
								)}
							</form.AppField>
							<form.AppField name="contactPhone">
								{(field) => (
									<field.TextField
										label="Phone"
										placeholder="+977 98XXXXXXXX"
									/>
								)}
							</form.AppField>
						</div>

						<form.AppField name="supportWhatsapp">
							{(field) => (
								<field.TextField
									label="WhatsApp"
									placeholder="+977 98XXXXXXXX"
									description="Shown on the app's Help & support screen."
								/>
							)}
						</form.AppField>

						<form.AppField name="contactAddress">
							{(field) => (
								<field.TextareaField
									label="Address"
									placeholder="Street, city, country"
									rows={3}
								/>
							)}
						</form.AppField>

						<div className="grid gap-4 sm:grid-cols-2">
							<form.AppField name="contactHours">
								{(field) => (
									<field.TextField
										label="Opening hours"
										placeholder="Sun-Fri, 9:00 AM - 6:00 PM"
									/>
								)}
							</form.AppField>
							<form.AppField name="mapUrl">
								{(field) => (
									<field.TextField
										label="Map link"
										type="url"
										placeholder="https://maps.google.com/…"
										description="Opens directions from the contact page."
									/>
								)}
							</form.AppField>
						</div>
					</FieldGroup>
				</FieldSet>

				{canUpdate && (
					<form.AppForm>
						<div className="flex justify-end pt-6">
							<form.SubmitButton
								formId={FORM_ID}
								isPending={mutation.isPending}
								requireDirty
							>
								Save
							</form.SubmitButton>
						</div>
					</form.AppForm>
				)}
			</fieldset>
		</form>
	);
}

export function ContactView() {
	const { data: settings, isLoading } = useQuery(getSettingsOptions());

	if (isLoading || !settings) {
		return (
			<LoadingState
				art={<SettingsLoadingArt />}
				text="Loading contact information…"
			/>
		);
	}

	return <ContactForm settings={settings} />;
}
