import { useAppForm } from "#/components/form";
import { CertificatePreview } from "#/features/shared/certificates/components/certificate-preview";
import { useUpsertCertificateTemplate } from "#/features/shared/certificates/mutations";
import { certificateTemplateSchema } from "#/features/shared/certificates/schema";
import type { ICertificateTemplate } from "#/features/shared/certificates/types";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	CertificateBrandArt,
	CertificateSignatureArt,
	CertificateTextArt,
	VisibilityArt,
} from "#/features/shared/courses/components/stepper/illustrations";

interface CertificateTemplateFormProps {
	courseId: string;
	template?: ICertificateTemplate | null;
	onSuccess?: () => void;
}

interface CertificateValues {
	title: string;
	body: string;
	signatureName: string;
	signatureTitle: string;
	accentColor: string;
	isActive: boolean;
	logoFile: File | null;
	signatureFile: File | null;
}

export function CertificateTemplateForm({
	courseId,
	template,
	onSuccess,
}: CertificateTemplateFormProps) {
	const isEdit = !!template;
	const mutation = useUpsertCertificateTemplate(courseId, onSuccess);

	const form = useAppForm({
		defaultValues: {
			title: template?.title ?? "Certificate of Completion",
			body:
				template?.body ??
				"This is to certify that {studentName} has successfully completed the course {courseName}.",
			signatureName: template?.signatureName ?? "",
			signatureTitle: template?.signatureTitle ?? "",
			accentColor: template?.accentColor ?? "#4f46e5",
			isActive: template?.isActive ?? true,
			logoFile: null as File | null,
			signatureFile: null as File | null,
		},
		validators: { onSubmit: certificateTemplateSchema },
		onSubmit: async ({ value }) => {
			mutation.mutate({
				title: value.title,
				body: value.body,
				signatureName: value.signatureName || undefined,
				signatureTitle: value.signatureTitle || undefined,
				accentColor: value.accentColor,
				isActive: value.isActive,
				logoFile: value.logoFile,
				signatureFile: value.signatureFile,
			});
		},
	});

	const steps: StepDef<CertificateValues>[] = [
		{
			key: "brand",
			eyebrow: "Brand",
			title: "Add your logo and color",
			description: "Shown at the top of every certificate for this course.",
			art: CertificateBrandArt,
			canAdvance: () => true,
			render: () => (
				<div className="flex flex-col gap-4">
					<form.AppField name="logoFile">
						{(field) => (
							<field.ImageFileField
								label="Logo"
								existingUrl={template?.logoImageUrl}
								uploadLabel="Upload logo"
							/>
						)}
					</form.AppField>
					<form.AppField name="accentColor">
						{(field) => (
							<field.TextField
								label="Accent color"
								type="color"
								description="Border and heading color"
							/>
						)}
					</form.AppField>
				</div>
			),
		},
		{
			key: "text",
			eyebrow: "Wording",
			title: "Write the certificate text",
			description: "Placeholders: {studentName}, {courseName}, {date}, {uid}",
			art: CertificateTextArt,
			canAdvance: (v) => v.title.trim().length > 0 && v.body.trim().length > 0,
			multiline: true,
			render: () => (
				<div className="flex flex-col gap-4">
					<form.AppField name="title">
						{(field) => (
							<field.TextField
								label="Title"
								placeholder="Certificate of Completion"
							/>
						)}
					</form.AppField>
					<form.AppField name="body">
						{(field) => (
							<field.TextareaField
								label="Body"
								placeholder="This is to certify that {studentName}…"
								rows={4}
							/>
						)}
					</form.AppField>
				</div>
			),
		},
		{
			key: "signature",
			eyebrow: "Signature",
			title: "Sign it",
			description: "Optional, shown at the bottom of the certificate.",
			art: CertificateSignatureArt,
			canAdvance: () => true,
			render: () => (
				<div className="flex flex-col gap-4">
					<form.AppField name="signatureFile">
						{(field) => (
							<field.ImageFileField
								label="Signature image"
								existingUrl={template?.signatureImageUrl}
								uploadLabel="Upload signature"
							/>
						)}
					</form.AppField>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="signatureName">
							{(field) => (
								<field.TextField
									label="Signature name"
									placeholder="Dr. Jane Doe"
								/>
							)}
						</form.AppField>
						<form.AppField name="signatureTitle">
							{(field) => (
								<field.TextField
									label="Signature title"
									placeholder="Lead Instructor"
								/>
							)}
						</form.AppField>
					</div>
				</div>
			),
		},
		{
			key: "active",
			eyebrow: "Publish",
			title: "Turn it on",
			description:
				"Issues certificates for this course automatically on completion, and lets you issue them manually.",
			art: VisibilityArt,
			canAdvance: () => true,
			render: () => (
				<form.AppField name="isActive">
					{(field) => (
						<field.SwitchField
							title="Active"
							description="Issue certificates for this course"
						/>
					)}
				</form.AppField>
			),
		},
	];

	return (
		<form.Subscribe selector={(s) => s.values}>
			{(values) => (
				<div className="grid gap-6 lg:grid-cols-2">
					<FormStepper<CertificateValues>
						steps={steps}
						values={values}
						eyebrow={isEdit ? "Edit" : "Create"}
						submitLabel={isEdit ? "Save" : "Create"}
						pendingLabel={isEdit ? "Saving…" : "Creating…"}
						isPending={mutation.isPending}
						onComplete={() => form.handleSubmit()}
						onCancel={() => form.reset()}
						cancelLabel="Reset"
						className="h-[560px] rounded-xl border bg-card"
					/>
					<CertificatePreview values={values} template={template} />
				</div>
			)}
		</form.Subscribe>
	);
}
