import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useAppForm } from "#/components/form";
import { ListCard } from "#/components/shared/list-card";
import { LoadingState } from "#/components/shared/loading-state";
import { FieldGroup, FieldLegend, FieldSet } from "#/components/ui/field";
import { SettingsLoadingArt } from "#/features/admin/settings/components/settings-illustrations";
import { useUpdateSettings } from "#/features/admin/settings/mutations";
import { getSettingsOptions } from "#/features/admin/settings/queries";
import type {
	IAppSettings,
	IUpdateSettingsPayload,
} from "#/features/admin/settings/types";
import { useHasPermission } from "#/features/shared/organization/use-permission";
import { formatDateTime } from "#/lib/date";

type LegalDoc = "terms" | "privacy";

const DOCS = {
	terms: {
		title: "Terms of use",
		description:
			"The agreement students accept when using the platform. Shown in the app and on the web.",
		legend: "Terms of use",
	},
	privacy: {
		title: "Privacy policy",
		description:
			"How student data is collected and used. Shown in the app and on the web.",
		legend: "Privacy policy",
	},
} as const satisfies Record<
	LegalDoc,
	{ title: string; description: string; legend: string }
>;

const legalSchema = z.object({
	content: z.string(),
	url: z
		.string()
		.trim()
		.refine((v) => v === "" || z.string().url().safeParse(v).success, {
			message: "Enter a valid URL",
		}),
});

const FORM_ID = "legal-document-form";

function LegalForm({
	doc,
	settings,
}: {
	doc: LegalDoc;
	settings: IAppSettings;
}) {
	const mutation = useUpdateSettings();
	const canUpdate = useHasPermission("settings", "update");

	const content =
		doc === "terms" ? settings.termsContent : settings.privacyContent;
	const url = doc === "terms" ? settings.termsUrl : settings.privacyUrl;
	const contentUpdatedAt =
		doc === "terms"
			? settings.termsContentUpdatedAt
			: settings.privacyContentUpdatedAt;

	const form = useAppForm({
		defaultValues: {
			content: content ?? "",
			url: url ?? "",
		},
		validators: { onSubmit: legalSchema },
		onSubmit: async ({ value }) => {
			const payload: IUpdateSettingsPayload =
				doc === "terms"
					? { termsContent: value.content, termsUrl: value.url }
					: { privacyContent: value.content, privacyUrl: value.url };
			mutation.mutate(payload);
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
					<FieldLegend>{DOCS[doc].legend}</FieldLegend>
					<FieldGroup>
						<form.AppField name="content">
							{(field) => (
								<field.RichTextField
									label="Document"
									description={
										contentUpdatedAt
											? `Last updated ${formatDateTime(contentUpdatedAt)}`
											: "Not published yet, clients fall back to the hosted link below."
									}
								/>
							)}
						</form.AppField>

						<form.AppField name="url">
							{(field) => (
								<field.TextField
									label="Hosted document URL"
									type="url"
									placeholder="https://…"
									description="Optional fallback used when the document above is empty."
								/>
							)}
						</form.AppField>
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

export function LegalView({ doc }: { doc: LegalDoc }) {
	const { data: settings, isLoading } = useQuery(getSettingsOptions());

	return (
		<ListCard
			title={DOCS[doc].title}
			description={DOCS[doc].description}
			isLoading={isLoading || !settings}
			loading={
				<LoadingState
					art={<SettingsLoadingArt />}
					text={`Loading ${DOCS[doc].title.toLowerCase()}…`}
				/>
			}
		>
			{settings && <LegalForm doc={doc} settings={settings} />}
		</ListCard>
	);
}
