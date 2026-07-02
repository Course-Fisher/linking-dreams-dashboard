import { z } from "zod";
import { useAppForm } from "#/components/form";
import {
	FieldGroup,
	FieldLegend,
	FieldSeparator,
	FieldSet,
} from "#/components/ui/field";
import { useUpdateSettings } from "#/features/admin/settings/mutations";
import type { IAppSettings } from "#/features/admin/settings/types";

const urlOrEmpty = z
	.string()
	.trim()
	.refine((v) => v === "" || z.string().url().safeParse(v).success, {
		message: "Enter a valid URL",
	});

const settingsSchema = z.object({
	siteName: z.string().min(1, "Site name is required"),
	siteDescription: z.string(),
	supportEmail: z
		.string()
		.refine((v) => v === "" || z.string().email().safeParse(v).success, {
			message: "Enter a valid email",
		}),
	contactPhone: z.string(),
	logoUrl: z.string(),
	faviconUrl: z.string(),
	socialLinks: z.object({
		facebook: urlOrEmpty,
		twitter: urlOrEmpty,
		instagram: urlOrEmpty,
		linkedin: urlOrEmpty,
		youtube: urlOrEmpty,
	}),
	maintenanceMode: z.boolean(),
	maintenanceMessage: z.string(),
	seoTitle: z.string(),
	seoDescription: z.string(),
	termsUrl: urlOrEmpty,
	privacyUrl: urlOrEmpty,
});

const FORM_ID = "app-settings-form";

export function SettingsForm({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();

	const form = useAppForm({
		defaultValues: {
			siteName: settings.siteName ?? "",
			siteDescription: settings.siteDescription ?? "",
			supportEmail: settings.supportEmail ?? "",
			contactPhone: settings.contactPhone ?? "",
			logoUrl: settings.logoUrl ?? "",
			faviconUrl: settings.faviconUrl ?? "",
			socialLinks: {
				facebook: settings.socialLinks?.facebook ?? "",
				twitter: settings.socialLinks?.twitter ?? "",
				instagram: settings.socialLinks?.instagram ?? "",
				linkedin: settings.socialLinks?.linkedin ?? "",
				youtube: settings.socialLinks?.youtube ?? "",
			},
			maintenanceMode: settings.maintenanceMode,
			maintenanceMessage: settings.maintenanceMessage ?? "",
			seoTitle: settings.seoTitle ?? "",
			seoDescription: settings.seoDescription ?? "",
			termsUrl: settings.termsUrl ?? "",
			privacyUrl: settings.privacyUrl ?? "",
		},
		validators: { onSubmit: settingsSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate(value);
		},
	});

	return (
		<div className="flex flex-col gap-6">
			<form
				id={FORM_ID}
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<div className="flex flex-col gap-8">
					<FieldSet>
						<FieldLegend>General</FieldLegend>
						<FieldGroup>
							<form.AppField name="siteName">
								{(field) => (
									<field.TextField
										label="Site name"
										placeholder="Linking Dreams"
									/>
								)}
							</form.AppField>
							<form.AppField name="siteDescription">
								{(field) => (
									<field.TextareaField
										label="Site description"
										placeholder="A short tagline shown across the platform"
										rows={3}
									/>
								)}
							</form.AppField>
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
											label="Contact phone"
											placeholder="+977 98XXXXXXXX"
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Branding</FieldLegend>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="logoUrl">
									{(field) => (
										<field.ImageField
											label="Logo"
											folder="settings"
											previewAspect="wide"
											previewClassName="max-w-52"
										/>
									)}
								</form.AppField>
								<form.AppField name="faviconUrl">
									{(field) => (
										<field.ImageField
											label="Favicon"
											folder="settings"
											previewAspect="square"
											previewClassName="max-w-24"
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Social links</FieldLegend>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="socialLinks.facebook">
									{(field) => (
										<field.TextField
											label="Facebook"
											type="url"
											placeholder="https://facebook.com/…"
										/>
									)}
								</form.AppField>
								<form.AppField name="socialLinks.twitter">
									{(field) => (
										<field.TextField
											label="Twitter / X"
											type="url"
											placeholder="https://x.com/…"
										/>
									)}
								</form.AppField>
								<form.AppField name="socialLinks.instagram">
									{(field) => (
										<field.TextField
											label="Instagram"
											type="url"
											placeholder="https://instagram.com/…"
										/>
									)}
								</form.AppField>
								<form.AppField name="socialLinks.linkedin">
									{(field) => (
										<field.TextField
											label="LinkedIn"
											type="url"
											placeholder="https://linkedin.com/…"
										/>
									)}
								</form.AppField>
								<form.AppField name="socialLinks.youtube">
									{(field) => (
										<field.TextField
											label="YouTube"
											type="url"
											placeholder="https://youtube.com/…"
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>SEO</FieldLegend>
						<FieldGroup>
							<form.AppField name="seoTitle">
								{(field) => (
									<field.TextField
										label="SEO title"
										placeholder="Linking Dreams — Learn without limits"
									/>
								)}
							</form.AppField>
							<form.AppField name="seoDescription">
								{(field) => (
									<field.TextareaField
										label="SEO description"
										placeholder="Shown in search engine results"
										rows={3}
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Legal</FieldLegend>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="termsUrl">
									{(field) => (
										<field.TextField
											label="Terms of service URL"
											type="url"
											placeholder="https://…"
										/>
									)}
								</form.AppField>
								<form.AppField name="privacyUrl">
									{(field) => (
										<field.TextField
											label="Privacy policy URL"
											type="url"
											placeholder="https://…"
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSeparator />

					<FieldSet>
						<FieldLegend>Maintenance</FieldLegend>
						<FieldGroup>
							<form.AppField name="maintenanceMode">
								{(field) => (
									<field.SwitchField
										title="Maintenance mode"
										description="Take the platform offline for visitors while you make changes"
									/>
								)}
							</form.AppField>
							<form.AppField name="maintenanceMessage">
								{(field) => (
									<field.TextareaField
										label="Maintenance message"
										placeholder="We'll be back shortly."
										rows={2}
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>
				</div>
			</form>

			<form.AppForm>
				<div className="flex justify-end">
					<form.SubmitButton
						formId={FORM_ID}
						isPending={mutation.isPending}
						requireDirty
					>
						Save changes
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
