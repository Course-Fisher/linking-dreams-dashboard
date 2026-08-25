import { CircleAlertIcon, CircleCheckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import {
	FieldDescription,
	FieldGroup,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field";
import type { ICategory } from "#/features/shared/categories/types";
import type { StepDef } from "#/features/shared/courses/components/stepper/form-stepper";
import { AudienceArt } from "#/features/shared/courses/components/stepper/illustrations";
import type { IKycDocument, IKycValues } from "../kyc-fields";
import {
	BIO_MIN_LENGTH,
	HEADLINE_MAX_LENGTH,
	type InstructorOnboardingFormSchema,
} from "../schema";
import type { IOnboardingOptions } from "../services";
import type { IDocument } from "../types";
import { DocumentList } from "./document-list";
import { DocumentEntryList } from "./entry-list";
import { KycStep } from "./kyc-step";
import {
	DocumentUploadArt,
	ProfileHeroArt,
	ReviewPendingArt,
} from "./onboarding-illustrations";
import type { OnboardingWizardForm } from "./onboarding-wizard-form";
import { ReviewSummary } from "./review-summary";
import { UploadDocumentDialog } from "./upload-dialog";

interface OnboardingStepsDeps {
	form: OnboardingWizardForm;
	documents: IDocument[];
	categories: ICategory[];
	categoryOptions: { value: string; label: string }[];
	kyc: IKycValues;
	kycDocument: IKycDocument;
	onKycChange: (patch: Partial<IKycValues>) => void;
	onKycDocumentChange: (patch: Partial<IKycDocument>) => void;
	degreeCount: number;
	teachingEntryCount: number;
	kycMissing: string[];
	options: IOnboardingOptions | undefined;
}

export function getOnboardingSteps({
	form,
	documents,
	categories,
	categoryOptions,
	kyc,
	kycDocument,
	onKycChange,
	onKycDocumentChange,
	degreeCount,
	teachingEntryCount,
	kycMissing,
	options,
}: OnboardingStepsDeps): StepDef<InstructorOnboardingFormSchema>[] {
	const steps: StepDef<InstructorOnboardingFormSchema>[] = [
		{
			key: "identity",
			eyebrow: "",
			title: "Put a face to your name",
			description:
				"Students are far likelier to enrol with an instructor they can see. A headshot, a one-line headline, and a short bio do most of that work.",
			art: ProfileHeroArt,
			fullWidth: true,
			canAdvance: (v) =>
				!!v.profileImage &&
				v.headline.trim().length > 0 &&
				v.phoneNumber.length === 10 &&
				v.location.trim().length > 0 &&
				v.bio.trim().length >= BIO_MIN_LENGTH,
			blockedReason: (v) => {
				const remaining = BIO_MIN_LENGTH - v.bio.trim().length;
				const missing = [
					!v.profileImage && "a profile photo",
					v.headline.trim().length === 0 && "a headline",
					v.phoneNumber.length !== 10 && "a 10-digit phone number",
					v.location.trim().length === 0 && "your location",
					remaining > 0 &&
						`${remaining} more character${remaining === 1 ? "" : "s"} of bio`,
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
					<FieldSet>
						<FieldLegend variant="label">Your details</FieldLegend>
						<FieldDescription>
							How you appear to students and how we reach you about this
							application.
						</FieldDescription>
						<form.AppField name="profileImage">
							{(field) => (
								<field.AttachmentImageField
									label="Profile photo"
									description="A clear, front-facing headshot works best."
									folder="instructor-profiles"
								/>
							)}
						</form.AppField>
						<form.AppField name="headline">
							{(field) => (
								<field.TextField
									label="Headline"
									placeholder="e.g. Senior Frontend Engineer & React Instructor"
									description={`What you do, in ${HEADLINE_MAX_LENGTH} characters or fewer. This shows under your name.`}
								/>
							)}
						</form.AppField>
						<FieldGroup className="@md/field-group:grid @md/field-group:grid-cols-2">
							<form.AppField name="phoneNumber">
								{(field) => (
									<field.TextField
										label="Phone number"
										type="tel"
										placeholder="98XXXXXXXX"
										description="10 digits. Only used for questions about this application."
									/>
								)}
							</form.AppField>
							<form.AppField name="location">
								{(field) => (
									<field.TextField
										label="Location"
										placeholder="e.g. Kathmandu, Nepal"
										description="Where you're based. Shown on your public profile."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">About you</FieldLegend>
						<FieldDescription>
							What you teach, what you've built, and why you're worth learning
							from. This is the main thing reviewers and students read.
						</FieldDescription>
						<form.AppField name="bio">
							{(field) => (
								<field.TextareaField
									label="About you"
									rows={7}
									placeholder="e.g. 10 years in digital marketing helping 100+ brands grow. Expert in SEO, paid advertising, and content strategy."
									description={`At least ${BIO_MIN_LENGTH} characters.`}
								/>
							)}
						</form.AppField>
					</FieldSet>
				</>
			),
		},
		{
			key: "teaching",
			eyebrow: "",
			title: "What will you teach?",
			description:
				"These decide where your courses appear and which reviewer picks up your application.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				v.subjects.filter((s) => s.trim().length > 0).length > 0 &&
				v.skills.filter((s) => s.trim().length > 0).length > 0 &&
				v.teachingLevels.length > 0 &&
				v.teachingLanguages.length > 0 &&
				(v.teachingCategoryIds.length > 0 || v.customCategories.length > 0),
			blockedReason: (v) => {
				const missing = [
					v.teachingCategoryIds.length === 0 &&
						v.customCategories.length === 0 &&
						"at least one category",
					v.subjects.filter((s) => s.trim().length > 0).length === 0 &&
						"at least one subject",
					v.skills.filter((s) => s.trim().length > 0).length === 0 &&
						"at least one skill",
					v.teachingLevels.length === 0 && "a teaching level",
					v.teachingLanguages.length === 0 && "a teaching language",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
					<FieldSet>
						<FieldLegend variant="label">Specialization</FieldLegend>
						<FieldDescription>
							The field you teach in, this decides where your courses appear
							and which reviewer picks up your application.
						</FieldDescription>
						<form.AppField name="teachingCategoryIds">
							{(field) => (
								<field.MultiSelectField
									label="Specialization"
									options={categoryOptions}
									description="The field you teach in. Pick every category your courses would sit in."
								/>
							)}
						</form.AppField>
						<form.AppField name="customCategories">
							{(field) => (
								<field.StringListField
									label="Something else? (optional)"
									placeholder="e.g. Podcast production"
									addLabel="Add a category"
									description="Name anything the list above doesn't cover."
								/>
							)}
						</form.AppField>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">What you'll teach</FieldLegend>
						<FieldDescription>
							The specific subjects and skills students will search for.
						</FieldDescription>
						<form.AppField name="subjects">
							{(field) => (
								<field.StringListField
									label="Subjects you want to teach"
									placeholder="e.g. SEO"
									addLabel="Add a subject"
								/>
							)}
						</form.AppField>
						<form.AppField name="skills">
							{(field) => (
								<field.StringListField
									label="Skills"
									placeholder="e.g. Google Analytics"
									addLabel="Add a skill"
								/>
							)}
						</form.AppField>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">Who you'll teach</FieldLegend>
						<FieldDescription>
							The levels and languages you're comfortable teaching in.
						</FieldDescription>
						<FieldGroup className="@md/field-group:grid @md/field-group:grid-cols-2">
							<form.AppField name="teachingLevels">
								{(field) => (
									<field.MultiSelectField
										label="Teaching level"
										options={options?.teachingLevels ?? []}
									/>
								)}
							</form.AppField>
							<form.AppField name="teachingLanguages">
								{(field) => (
									<field.MultiSelectField
										label="Languages you can teach in"
										options={options?.teachingLanguages ?? []}
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>
				</>
			),
		},
		{
			key: "experience",
			eyebrow: "",
			title: "What backs you up?",
			description:
				"One qualification is required. Everything else here is optional, add it only if it strengthens your application.",
			art: DocumentUploadArt,
			fullWidth: true,
			canAdvance: (v) =>
				degreeCount > 0 &&
				(v.hasTaughtBefore === false ||
					(v.hasTaughtBefore === true && teachingEntryCount > 0)),
			blockedReason: (v) => {
				const missing = [
					degreeCount === 0 && "at least one qualification",
					v.hasTaughtBefore === null && "whether you've taught before",
					v.hasTaughtBefore === true &&
						teachingEntryCount === 0 &&
						"at least one teaching role",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
					<FieldGroup className="@md/field-group:grid @md/field-group:grid-cols-2">
						<form.AppField name="yearsOfExperience">
							{(field) => (
								<field.NumberField
									label="Years of teaching experience"
									min={0}
									max={70}
									description="0 is fine if you're just starting."
								/>
							)}
						</form.AppField>
						<form.AppField name="currentOccupation">
							{(field) => (
								<field.TextField
									label="Current occupation (optional)"
									placeholder="e.g. Digital marketing consultant"
								/>
							)}
						</form.AppField>
					</FieldGroup>

					<FieldSet>
						<FieldLegend variant="label">Qualifications</FieldLegend>
						<FieldDescription>
							Add at least one. A scan of the certificate is optional, list the
							degree even if you don't have the paperwork to hand.
						</FieldDescription>
						<DocumentEntryList
							documentType="academics"
							documents={documents}
							addLabel="Add a qualification"
							emptyHint="Add the degree, diploma or certificate that qualifies you to teach."
						/>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">Teaching history</FieldLegend>
						<FieldDescription>
							Either answer is fine, plenty of excellent instructors start
							here.
						</FieldDescription>
						<form.AppField name="hasTaughtBefore">
							{(field) => <field.YesNoField label="Have you taught before?" />}
						</form.AppField>
						<form.Subscribe selector={(s) => s.values.hasTaughtBefore}>
							{(hasTaught) =>
								hasTaught === true ? (
									<DocumentEntryList
										documentType="teaching"
										documents={documents}
										addLabel="Add a teaching role"
										emptyHint="Add where you taught, what you taught, and how."
									/>
								) : null
							}
						</form.Subscribe>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">Work history</FieldLegend>
						<FieldDescription>
							Optional, but the roles behind your expertise make an application
							much easier to approve.
						</FieldDescription>
						<DocumentEntryList
							documentType="experience"
							documents={documents}
							addLabel="Add a role"
							emptyHint="List the jobs that back up what you want to teach."
						/>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">
							Portfolio &amp; certifications (optional)
						</FieldLegend>
						<FieldDescription>
							A CV, awards or work samples. Applications with supporting
							documents are reviewed faster.
						</FieldDescription>
						<form.AppField name="certificationsSummary">
							{(field) => (
								<field.TextareaField
									label="Certifications"
									rows={3}
									placeholder="e.g. Google Ads Certified, HubSpot Inbound Marketing"
									description="Anything without a document to upload."
								/>
							)}
						</form.AppField>
						<form.AppField name="portfolioLinks">
							{(field) => (
								<field.TextareaField
									label="Portfolio / previous work"
									rows={3}
									placeholder="https://yoursite.com/case-study&#10;https://github.com/you"
									description="One URL per line."
								/>
							)}
						</form.AppField>
						<UploadDocumentDialog />
						{documents.length > 0 && <DocumentList documents={documents} />}
					</FieldSet>
				</>
			),
		},
		{
			key: "availability",
			eyebrow: "",
			title: "How much time can you give?",
			description:
				"This sets expectations on both sides, it doesn't lock you into anything, and it isn't shown to students.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				!!v.timeCommitment && v.revenueExpectation.trim().length > 0,
			blockedReason: (v) => {
				const missing = [
					!v.timeCommitment && "a time commitment",
					v.revenueExpectation.trim().length === 0 && "a revenue expectation",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
					<FieldSet>
						<FieldLegend variant="label">Time commitment</FieldLegend>
						<FieldDescription>
							How much time you can give the platform. Nothing here locks you
							in.
						</FieldDescription>
						<form.AppField name="timeCommitment">
							{(field) => (
								<field.RadioGroupField
									label="Time commitment"
									options={options?.timeCommitments ?? []}
								/>
							)}
						</form.AppField>
					</FieldSet>

					<FieldSet>
						<FieldLegend variant="label">Revenue expectation</FieldLegend>
						<FieldDescription>
							What you're hoping to earn. A range or a per-course rate is fine.
						</FieldDescription>
						<form.AppField name="revenueExpectation">
							{(field) => (
								<field.TextField
									label="Revenue expectation"
									placeholder="e.g. NPR 40,000/month, or 60% per course"
								/>
							)}
						</form.AppField>
					</FieldSet>
				</>
			),
		},
		{
			key: "kyc",
			eyebrow: "",
			title: "Verify your identity",
			description:
				"Required before you can be approved or receive payouts. Which details we need depends on the document you choose.",
			art: DocumentUploadArt,
			canAdvance: () => kycMissing.length === 0,
			blockedReason: () =>
				kycMissing.length
					? `Add ${kycMissing.map((m) => m.toLowerCase()).join(", ")}`
					: null,
			render: () => (
				<KycStep
					values={kyc}
					document={kycDocument}
					onChange={onKycChange}
					onDocumentChange={onKycDocumentChange}
				/>
			),
		},
	];

	const reviewStep: StepDef<InstructorOnboardingFormSchema> = {
		key: "review",
		eyebrow: "",
		title: "Check it over",
		description:
			"This is what our reviewers will see. You'll get an email once your application has been looked at.",
		art: ReviewPendingArt,
		fullWidth: true,
		canAdvance: (values) => steps.every((step) => step.canAdvance(values)),
		blockedReason: (values) => {
			const incomplete = steps
				.filter((step) => !step.canAdvance(values))
				.map((step) => step.blockedReason?.(values) ?? "Incomplete")
				.filter(Boolean);
			return incomplete.length > 0
				? `Complete all required steps: ${incomplete.join(", ")}`
				: null;
		},
		render: ({ goToStep }) => (
			<form.Subscribe selector={(s) => [s.values, s.errorMap] as const}>
				{([values, errorMap]) => {
					const incomplete = steps
						.map((step) => ({
							key: step.key,
							title: step.title,
							reason: step.canAdvance(values)
								? null
								: (step.blockedReason?.(values) ?? "Incomplete"),
						}))
						.filter(
							(s): s is { key: string; title: string; reason: string } =>
								s.reason !== null,
						);

					return (
						<div className="flex flex-col gap-4">
							{incomplete.length > 0 ? (
								<Alert variant="warning">
									<CircleAlertIcon />
									<AlertTitle>
										{incomplete.length} step{incomplete.length === 1 ? "" : "s"}{" "}
										still need{incomplete.length === 1 ? "s" : ""} attention
									</AlertTitle>
									<AlertDescription>
										<ul className="flex flex-col gap-1.5">
											{incomplete.map((s) => (
												<li key={s.key} className="flex items-center gap-2">
													<span>
														<span className="font-medium">{s.title}:</span>{" "}
														{s.reason}
													</span>
													<button
														type="button"
														className="shrink-0 whitespace-nowrap font-medium underline underline-offset-2"
														onClick={() => goToStep(s.key)}
													>
														Fix
													</button>
												</li>
											))}
										</ul>
									</AlertDescription>
								</Alert>
							) : (
								<Alert variant="success">
									<CircleCheckIcon />
									<AlertDescription>
										Everything's filled in, ready to submit.
									</AlertDescription>
								</Alert>
							)}
							{!!errorMap.onSubmit && (
								<Alert variant="destructive">
									<AlertTitle>Some details need fixing</AlertTitle>
									<AlertDescription>
										{incomplete.length > 0
											? "Use the checklist above to jump to what's missing."
											: "Step back through the wizard to complete the highlighted fields."}
									</AlertDescription>
								</Alert>
							)}
							<ReviewSummary
								values={values as InstructorOnboardingFormSchema}
								categories={categories}
								documents={documents}
							/>
						</div>
					);
				}}
			</form.Subscribe>
		),
	};

	return [...steps, reviewStep];
}
