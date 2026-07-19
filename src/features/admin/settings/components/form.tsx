import { z } from "zod";
import { useAppForm } from "#/components/form";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import { TabsContent } from "#/components/ui/tabs";
import { useUpdateSettings } from "#/features/admin/settings/mutations";
import type { IAppSettings } from "#/features/admin/settings/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";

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
	paymentQrImageUrl: z.string(),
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
	const canUpdate = useHasPermission("settings", "update");

	const form = useAppForm({
		defaultValues: {
			siteName: settings.siteName ?? "",
			siteDescription: settings.siteDescription ?? "",
			supportEmail: settings.supportEmail ?? "",
			contactPhone: settings.contactPhone ?? "",
			logoUrl: settings.logoUrl ?? "",
			faviconUrl: settings.faviconUrl ?? "",
			paymentQrImageUrl: settings.paymentQrImageUrl ?? "",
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

	const saveRow = canUpdate && (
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
	);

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
				<TabsContent value="general" className="pt-4">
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
					{saveRow}
				</TabsContent>

				<TabsContent value="branding" className="pt-4">
					<FieldSet>
						<FieldLegend>Branding</FieldLegend>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<form.AppField name="logoUrl">
									{(field) => (
										<field.AttachmentImageField
											label="Logo"
											folder="settings"
											uploadLabel="Upload logo"
										/>
									)}
								</form.AppField>
								<form.AppField name="faviconUrl">
									{(field) => (
										<field.AttachmentImageField
											label="Favicon"
											folder="settings"
											uploadLabel="Upload favicon"
										/>
									)}
								</form.AppField>
							</div>
						</FieldGroup>
					</FieldSet>

					<FieldSet>
						<FieldLegend>Payment QR</FieldLegend>
						<FieldGroup>
							<form.AppField name="paymentQrImageUrl">
								{(field) => (
									<field.AttachmentImageField
										label="Manual checkout QR code"
										folder="settings"
										uploadLabel="Upload QR code"
										description="Shown to students during manual (QR) checkout, a single platform-wide payment QR, e.g. eSewa or a bank QR."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>
					{saveRow}
				</TabsContent>

				<TabsContent value="social" className="pt-4">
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
					{saveRow}
				</TabsContent>

				<TabsContent value="seo" className="flex flex-col gap-8 pt-4">
					<FieldSet>
						<FieldLegend>SEO</FieldLegend>
						<FieldGroup>
							<form.AppField name="seoTitle">
								{(field) => (
									<field.TextField
										label="SEO title"
										placeholder="Linking Dreams, Learn without limits"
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
					{saveRow}
				</TabsContent>

				<TabsContent value="maintenance" className="pt-4">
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
					{saveRow}
				</TabsContent>
			</fieldset>
		</form>
	);
}
