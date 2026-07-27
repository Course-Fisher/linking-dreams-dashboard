import { useAppForm } from "#/components/form";
import { FieldGroup } from "#/components/ui/field";
import { useUpsertCertificateTemplate } from "#/features/shared/certificates/mutations";
import { certificateTemplateSchema } from "#/features/shared/certificates/schema";
import type { ICertificateTemplate } from "#/features/shared/certificates/types";

interface CertificateTemplateFormProps {
	courseId: string;
	template?: ICertificateTemplate | null;
	onSuccess?: () => void;
}

export function CertificateTemplateForm({
	courseId,
	template,
	onSuccess,
}: CertificateTemplateFormProps) {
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

	return (
		<div className="flex flex-col gap-6">
			<form
				id="certificate-template-form"
				onSubmit={(e) => {
					e.preventDefault();
					e.stopPropagation();
					form.handleSubmit();
				}}
			>
				<FieldGroup>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="logoFile">
							{(field) => (
								<field.ImageFileField
									label="Logo"
									existingUrl={template?.logoImageUrl}
									uploadLabel="Upload logo"
								/>
							)}
						</form.AppField>
						<form.AppField name="signatureFile">
							{(field) => (
								<field.ImageFileField
									label="Signature image"
									existingUrl={template?.signatureImageUrl}
									uploadLabel="Upload signature"
								/>
							)}
						</form.AppField>
					</div>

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
								description="Placeholders: {studentName}, {courseName}, {date}, {uid}"
								placeholder="This is to certify that {studentName}…"
								rows={3}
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

					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="accentColor">
							{(field) => (
								<field.TextField
									label="Accent color"
									type="color"
									description="Border and heading color"
								/>
							)}
						</form.AppField>
						<form.AppField name="isActive">
							{(field) => (
								<field.SwitchField
									title="Active"
									description="Issue certificates for this course (auto on completion + manual)"
								/>
							)}
						</form.AppField>
					</div>
				</FieldGroup>
			</form>

			<form.AppForm>
				<div className="flex justify-end gap-3">
					<form.SubmitButton
						formId="certificate-template-form"
						isPending={mutation.isPending}
					>
						{template ? "Save template" : "Create template"}
					</form.SubmitButton>
				</div>
			</form.AppForm>
		</div>
	);
}
