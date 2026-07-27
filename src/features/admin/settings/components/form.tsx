import { z } from "zod";
import { useAppForm } from "#/components/form";
import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";
import {
	Field,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field";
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

function SectionForm({
	formId,
	canUpdate,
	onSubmit,
	children,
}: {
	formId: string;
	canUpdate: boolean;
	onSubmit: (e: React.FormEvent) => void;
	children: React.ReactNode;
}) {
	return (
		<form
			id={formId}
			onSubmit={(e) => {
				e.preventDefault();
				e.stopPropagation();
				onSubmit(e);
			}}
		>
			<fieldset disabled={!canUpdate} className="contents">
				{children}
			</fieldset>
		</form>
	);
}

function GeneralTab({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");
	const formId = "settings-general-form";

	const form = useAppForm({
		defaultValues: {
			siteName: settings.siteName ?? "",
			siteDescription: settings.siteDescription ?? "",
			supportEmail: settings.supportEmail ?? "",
			contactPhone: settings.contactPhone ?? "",
		},
		validators: {
			onSubmit: z.object({
				siteName: z.string().min(1, "Site name is required"),
				siteDescription: z.string(),
				supportEmail: z
					.string()
					.refine((v) => v === "" || z.string().email().safeParse(v).success, {
						message: "Enter a valid email",
					}),
				contactPhone: z.string(),
			}),
		},
		onSubmit: async ({ value }) => mutation.mutate(value),
	});

	return (
		<TabsContent value="general" className="pt-4">
			<SectionForm
				formId={formId}
				canUpdate={canUpdate}
				onSubmit={form.handleSubmit}
			>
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
				{canUpdate && (
					<form.AppForm>
						<div className="flex justify-end pt-6">
							<form.SubmitButton
								formId={formId}
								isPending={mutation.isPending}
								requireDirty
							>
								Save
							</form.SubmitButton>
						</div>
					</form.AppForm>
				)}
			</SectionForm>
		</TabsContent>
	);
}

function BrandingTab({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");
	if (!canUpdate) return null;

	return (
		<TabsContent value="branding" className="pt-4">
			<FieldSet>
				<FieldLegend>Branding</FieldLegend>
				<FieldGroup>
					<div className="grid gap-4 sm:grid-cols-2">
						<Field>
							<FieldLabel>Logo</FieldLabel>
							<AttachmentImageUpload
								value={settings.logoUrl ?? undefined}
								onChange={(url) => mutation.mutate({ logoUrl: url })}
								onRemove={() => mutation.mutate({ logoUrl: "" })}
								folder="settings"
								label="Upload logo"
							/>
						</Field>
						<Field>
							<FieldLabel>Favicon</FieldLabel>
							<AttachmentImageUpload
								value={settings.faviconUrl ?? undefined}
								onChange={(url) => mutation.mutate({ faviconUrl: url })}
								onRemove={() => mutation.mutate({ faviconUrl: "" })}
								folder="settings"
								label="Upload favicon"
							/>
						</Field>
					</div>
				</FieldGroup>
			</FieldSet>

			<FieldSet>
				<FieldLegend>Payment QR</FieldLegend>
				<FieldGroup>
					<Field>
						<FieldLabel>Manual checkout QR code</FieldLabel>
						<AttachmentImageUpload
							value={settings.paymentQrImageUrl ?? undefined}
							onChange={(url) => mutation.mutate({ paymentQrImageUrl: url })}
							onRemove={() => mutation.mutate({ paymentQrImageUrl: "" })}
							folder="settings"
							label="Upload QR code"
						/>
					</Field>
				</FieldGroup>
			</FieldSet>
		</TabsContent>
	);
}

function SocialTab({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");
	const formId = "settings-social-form";

	const form = useAppForm({
		defaultValues: {
			facebook: settings.socialLinks?.facebook ?? "",
			twitter: settings.socialLinks?.twitter ?? "",
			instagram: settings.socialLinks?.instagram ?? "",
			linkedin: settings.socialLinks?.linkedin ?? "",
			youtube: settings.socialLinks?.youtube ?? "",
		},
		validators: {
			onSubmit: z.object({
				facebook: urlOrEmpty,
				twitter: urlOrEmpty,
				instagram: urlOrEmpty,
				linkedin: urlOrEmpty,
				youtube: urlOrEmpty,
			}),
		},
		onSubmit: async ({ value }) => mutation.mutate({ socialLinks: value }),
	});

	return (
		<TabsContent value="social" className="pt-4">
			<SectionForm
				formId={formId}
				canUpdate={canUpdate}
				onSubmit={form.handleSubmit}
			>
				<FieldSet>
					<FieldLegend>Social links</FieldLegend>
					<FieldGroup>
						<div className="grid gap-4 sm:grid-cols-2">
							<form.AppField name="facebook">
								{(field) => (
									<field.TextField
										label="Facebook"
										type="url"
										placeholder="https://facebook.com/…"
									/>
								)}
							</form.AppField>
							<form.AppField name="twitter">
								{(field) => (
									<field.TextField
										label="Twitter / X"
										type="url"
										placeholder="https://x.com/…"
									/>
								)}
							</form.AppField>
							<form.AppField name="instagram">
								{(field) => (
									<field.TextField
										label="Instagram"
										type="url"
										placeholder="https://instagram.com/…"
									/>
								)}
							</form.AppField>
							<form.AppField name="linkedin">
								{(field) => (
									<field.TextField
										label="LinkedIn"
										type="url"
										placeholder="https://linkedin.com/…"
									/>
								)}
							</form.AppField>
							<form.AppField name="youtube">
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
				{canUpdate && (
					<form.AppForm>
						<div className="flex justify-end pt-6">
							<form.SubmitButton
								formId={formId}
								isPending={mutation.isPending}
								requireDirty
							>
								Save
							</form.SubmitButton>
						</div>
					</form.AppForm>
				)}
			</SectionForm>
		</TabsContent>
	);
}

function SeoTab({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");
	const formId = "settings-seo-form";

	const form = useAppForm({
		defaultValues: {
			seoTitle: settings.seoTitle ?? "",
			seoDescription: settings.seoDescription ?? "",
			termsUrl: settings.termsUrl ?? "",
			privacyUrl: settings.privacyUrl ?? "",
		},
		validators: {
			onSubmit: z.object({
				seoTitle: z.string(),
				seoDescription: z.string(),
				termsUrl: urlOrEmpty,
				privacyUrl: urlOrEmpty,
			}),
		},
		onSubmit: async ({ value }) => mutation.mutate(value),
	});

	return (
		<TabsContent value="seo" className="flex flex-col gap-8 pt-4">
			<SectionForm
				formId={formId}
				canUpdate={canUpdate}
				onSubmit={form.handleSubmit}
			>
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
				{canUpdate && (
					<form.AppForm>
						<div className="flex justify-end pt-6">
							<form.SubmitButton
								formId={formId}
								isPending={mutation.isPending}
								requireDirty
							>
								Save
							</form.SubmitButton>
						</div>
					</form.AppForm>
				)}
			</SectionForm>
		</TabsContent>
	);
}

function MaintenanceTab({ settings }: { settings: IAppSettings }) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");
	const formId = "settings-maintenance-form";

	const form = useAppForm({
		defaultValues: {
			maintenanceMode: settings.maintenanceMode,
			maintenanceMessage: settings.maintenanceMessage ?? "",
		},
		validators: {
			onSubmit: z.object({
				maintenanceMode: z.boolean(),
				maintenanceMessage: z.string(),
			}),
		},
		onSubmit: async ({ value }) => mutation.mutate(value),
	});

	return (
		<TabsContent value="maintenance" className="pt-4">
			<SectionForm
				formId={formId}
				canUpdate={canUpdate}
				onSubmit={form.handleSubmit}
			>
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
				{canUpdate && (
					<form.AppForm>
						<div className="flex justify-end pt-6">
							<form.SubmitButton
								formId={formId}
								isPending={mutation.isPending}
								requireDirty
							>
								Save
							</form.SubmitButton>
						</div>
					</form.AppForm>
				)}
			</SectionForm>
		</TabsContent>
	);
}

export function SettingsForm({ settings }: { settings: IAppSettings }) {
	return (
		<>
			<GeneralTab settings={settings} />
			<BrandingTab settings={settings} />
			<SocialTab settings={settings} />
			<SeoTab settings={settings} />
			<MaintenanceTab settings={settings} />
		</>
	);
}
