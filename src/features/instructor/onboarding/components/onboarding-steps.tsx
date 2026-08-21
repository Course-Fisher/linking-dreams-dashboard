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
	GENDERS,
	TEACHING_LANGUAGES,
	TEACHING_LEVELS,
	TIME_COMMITMENTS,
	TIME_SLOTS,
} from "../onboarding-fields";
import {
	BIO_MAX_LENGTH,
	BIO_MIN_LENGTH,
	HEADLINE_MAX_LENGTH,
	type InstructorOnboardingFormSchema,
} from "../schema";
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
}: OnboardingStepsDeps): StepDef<InstructorOnboardingFormSchema>[] {
	const steps: StepDef<InstructorOnboardingFormSchema>[] = [
		{
			key: "identity",
			eyebrow: "About you",
			title: "Put a face to your name",
			description:
				"Students are far likelier to enrol with an instructor they can see. A clear headshot and a one-line headline do most of that work.",
			art: ProfileHeroArt,
			canAdvance: (v) =>
				!!v.profileImage &&
				v.headline.trim().length > 0 &&
				v.phoneNumber.length === 10,
			blockedReason: (v) => {
				const missing = [
					!v.profileImage && "a profile photo",
					v.headline.trim().length === 0 && "a headline",
					v.phoneNumber.length !== 10 && "a 10-digit phone number",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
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
					<div className="grid gap-4 sm:grid-cols-2">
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
						<form.AppField name="gender">
							{(field) => (
								<field.SelectField
									label="Gender (optional)"
									placeholder="Prefer not to say"
									options={[...GENDERS]}
								/>
							)}
						</form.AppField>
					</div>
				</>
			),
		},
		{
			key: "bio",
			eyebrow: "About you",
			title: "Tell students your story",
			description:
				"What you teach, what you've built, and why you're worth learning from. This is the main thing reviewers and students read.",
			art: AudienceArt,
			multiline: true,
			fullWidth: true,
			canAdvance: (v) => v.bio.trim().length >= BIO_MIN_LENGTH,
			blockedReason: (v) => {
				const remaining = BIO_MIN_LENGTH - v.bio.trim().length;
				return remaining > 0
					? `${remaining} more character${remaining === 1 ? "" : "s"} needed`
					: null;
			},
			render: () => (
				<form.AppField name="bio">
					{(field) => (
						<field.TextareaField
							label="About you"
							rows={8}
							placeholder="e.g. 10 years in digital marketing helping 100+ brands grow. Expert in SEO, paid advertising, and content strategy."
							description={`At least ${BIO_MIN_LENGTH} characters, up to ${BIO_MAX_LENGTH}.`}
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "professional",
			eyebrow: "Professional",
			title: "What do you do now?",
			description:
				"Your current role gives reviewers context for everything else. All of it is optional except your years of experience.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<>
					<form.AppField name="currentOccupation">
						{(field) => (
							<field.TextField
								label="Current occupation (optional)"
								placeholder="e.g. Digital marketing consultant"
							/>
						)}
					</form.AppField>
					<div className="grid gap-4 sm:grid-cols-2">
						<form.AppField name="currentOrganization">
							{(field) => (
								<field.TextField
									label="Organisation (optional)"
									placeholder="e.g. DigitalEdge Agency"
								/>
							)}
						</form.AppField>
						<form.AppField name="jobTitle">
							{(field) => (
								<field.TextField
									label="Job title (optional)"
									placeholder="e.g. CMO"
								/>
							)}
						</form.AppField>
					</div>
					<div className="grid gap-4 sm:grid-cols-2">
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
						<form.AppField name="yearsOfIndustryExperience">
							{(field) => (
								<field.NumberField
									label="Years of industry experience"
									min={0}
									max={70}
									description="Time in the field itself."
								/>
							)}
						</form.AppField>
					</div>

					<FieldSet>
						<FieldLegend variant="label">Work history</FieldLegend>
						<FieldDescription>
							Optional, but the roles behind your expertise make an application
							much easier to approve. Attaching an employment letter is optional
							- the entry counts on its own.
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
							Where else can we find you?
						</FieldLegend>
						<FieldDescription>
							All optional, they help reviewers verify your background.
						</FieldDescription>
						<FieldGroup>
							<form.AppField name="linkedinUrl">
								{(field) => (
									<field.TextField
										label="LinkedIn"
										placeholder="https://linkedin.com/in/you"
									/>
								)}
							</form.AppField>
							<form.AppField name="websiteUrl">
								{(field) => (
									<field.TextField
										label="Website or portfolio"
										placeholder="https://yoursite.com"
									/>
								)}
							</form.AppField>
							<form.AppField name="socialLinks">
								{(field) => (
									<field.TextareaField
										label="Other links"
										rows={2}
										placeholder="https://github.com/you, https://youtube.com/@you"
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>
				</>
			),
		},
		{
			key: "teaching",
			eyebrow: "Teaching",
			title: "What will you teach?",
			description:
				"These decide where your courses appear and which reviewer picks up your application.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				v.subjects.filter((s) => s.trim().length > 0).length > 0 &&
				v.skills.filter((s) => s.trim().length > 0).length > 0 &&
				v.expertiseAreas.filter((s) => s.trim().length > 0).length > 0 &&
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
					v.expertiseAreas.filter((s) => s.trim().length > 0).length === 0 &&
						"at least one area of expertise",
					v.skills.filter((s) => s.trim().length > 0).length === 0 &&
						"at least one skill",
					v.teachingLevels.length === 0 && "a teaching level",
					v.teachingLanguages.length === 0 && "a teaching language",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
					<form.AppField name="teachingCategoryIds">
						{(field) => (
							<field.MultiSelectField
								label="Teaching categories"
								options={categoryOptions}
								description="Pick every category your courses would sit in."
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
					<form.AppField name="subjects">
						{(field) => (
							<field.StringListField
								label="Subjects you want to teach"
								placeholder="e.g. SEO"
								addLabel="Add a subject"
							/>
						)}
					</form.AppField>
					<form.AppField name="expertiseAreas">
						{(field) => (
							<field.StringListField
								label="Areas of expertise"
								placeholder="e.g. Digital marketing"
								addLabel="Add an area"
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
					<form.AppField name="teachingLevels">
						{(field) => (
							<field.MultiSelectField
								label="Teaching level"
								options={TEACHING_LEVELS}
							/>
						)}
					</form.AppField>
					<form.AppField name="teachingLanguages">
						{(field) => (
							<field.MultiSelectField
								label="Languages you can teach in"
								options={TEACHING_LANGUAGES}
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "education",
			eyebrow: "Education",
			title: "Your qualifications",
			description:
				"Add at least one. A scan of the certificate is optional, list the degree even if you don't have the paperwork to hand.",
			art: DocumentUploadArt,
			fullWidth: true,
			canAdvance: () => degreeCount > 0,
			blockedReason: () =>
				degreeCount === 0 ? "Add at least one qualification" : null,
			render: () => (
				<>
					<DocumentEntryList
						documentType="academics"
						documents={documents}
						addLabel="Add a qualification"
						emptyHint="Add the degree, diploma or certificate that qualifies you to teach."
					/>
					<form.AppField name="certificationsSummary">
						{(field) => (
							<field.TextareaField
								label="Relevant certifications (optional)"
								rows={3}
								placeholder="e.g. Google Ads Certified, HubSpot Inbound Marketing"
								description="Anything without a document to upload."
							/>
						)}
					</form.AppField>
					<form.AppField name="portfolioLinks">
						{(field) => (
							<field.TextareaField
								label="Portfolio / previous work (optional)"
								rows={3}
								placeholder="https://yoursite.com/case-study&#10;https://github.com/you"
								description="One URL per line."
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "teaching-history",
			eyebrow: "Teaching",
			title: "Have you taught before?",
			description:
				"Either answer is fine, plenty of excellent instructors start here. Saying yes lets you add where and what you taught.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				v.hasTaughtBefore === false ||
				(v.hasTaughtBefore === true && teachingEntryCount > 0),
			blockedReason: (v) => {
				if (v.hasTaughtBefore === null)
					return "Answer whether you've taught before";
				if (v.hasTaughtBefore === true && teachingEntryCount === 0)
					return "Add at least one teaching role";
				return null;
			},
			render: () => (
				<>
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
				</>
			),
		},
		{
			key: "availability",
			eyebrow: "Availability",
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
					<form.AppField name="timeCommitment">
						{(field) => (
							<field.RadioGroupField
								label="Time commitment"
								options={[...TIME_COMMITMENTS]}
							/>
						)}
					</form.AppField>
					<form.AppField name="preferredTimeSlots">
						{(field) => (
							<field.MultiSelectField
								label="Preferred time slots (optional)"
								options={TIME_SLOTS}
								description="When you'd usually be available to teach."
							/>
						)}
					</form.AppField>
					<FieldSet>
						<FieldLegend variant="label">Technical readiness</FieldLegend>
						<FieldDescription>
							Neither is a requirement, it tells us what support you might
							need.
						</FieldDescription>
						<FieldGroup>
							<form.AppField name="hasComputer">
								{(field) => (
									<field.YesNoField label="Do you have a laptop or desktop?" />
								)}
							</form.AppField>
							<form.AppField name="hasStableInternet">
								{(field) => (
									<field.YesNoField label="Do you have a stable internet connection?" />
								)}
							</form.AppField>
						</FieldGroup>
					</FieldSet>
					<form.AppField name="revenueExpectation">
						{(field) => (
							<field.TextField
								label="Revenue expectation"
								placeholder="e.g. NPR 40,000/month, or 60% per course"
								description="A range or a per-course rate is fine, anything that tells us what you're hoping for."
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "kyc",
			eyebrow: "Identity",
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
		{
			key: "documents",
			eyebrow: "Supporting documents",
			title: "Anything else to back you up?",
			description:
				"Optional. Your CV, certificates, awards or work samples, applications with supporting documents are reviewed faster.",
			art: DocumentUploadArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<div className="flex flex-col gap-4">
					<UploadDocumentDialog />
					{documents.length > 0 ? (
						<DocumentList documents={documents} />
					) : (
						<p className="text-sm text-muted-foreground">
							No documents yet. You can skip this and add them later from your
							profile.
						</p>
					)}
				</div>
			),
		},
	];

	const reviewStep: StepDef<InstructorOnboardingFormSchema> = {
		key: "review",
		eyebrow: "Review",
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
							<form.AppField name="additionalComments">
								{(field) => (
									<field.TextareaField
										label="Anything else we should know? (optional)"
										rows={3}
										placeholder="Anything that doesn't fit the questions above."
									/>
								)}
							</form.AppField>
						</div>
					);
				}}
			</form.Subscribe>
		),
	};

	return [...steps, reviewStep];
}
