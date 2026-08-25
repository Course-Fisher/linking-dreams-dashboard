import { CircleAlertIcon, CircleCheckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Card, CardContent } from "#/components/ui/card";
import { FieldGroup } from "#/components/ui/field";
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
import { DocumentEntryList } from "./entry-list";
import { KycStep } from "./kyc-step";
import {
	DocumentUploadArt,
	ProfileHeroArt,
	ReviewPendingArt,
} from "./onboarding-illustrations";
import type { OnboardingWizardForm } from "./onboarding-wizard-form";
import { ReviewSummary } from "./review-summary";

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
			title: "Your details",
			description:
				"How you appear to students, and how we reach you about this application.",
			art: ProfileHeroArt,
			fullWidth: true,
			canAdvance: (v) =>
				!!v.profileImage &&
				v.headline.trim().length > 0 &&
				v.phoneNumber.length === 10 &&
				v.location.trim().length > 0,
			blockedReason: (v) => {
				const missing = [
					!v.profileImage && "a profile photo",
					v.headline.trim().length === 0 && "a headline",
					v.phoneNumber.length !== 10 && "a 10-digit phone number",
					v.location.trim().length === 0 && "your location",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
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
										description={`What you do, in ${HEADLINE_MAX_LENGTH} characters or fewer.`}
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
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "bio",
			eyebrow: "",
			title: "About you",
			description:
				"What you teach, what you have built, and why you are worth learning from. This is the main thing reviewers and students read.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) => v.bio.trim().length >= BIO_MIN_LENGTH,
			blockedReason: (v) => {
				const remaining = BIO_MIN_LENGTH - v.bio.trim().length;
				return remaining > 0
					? `${remaining} more character${remaining === 1 ? "" : "s"} needed`
					: null;
			},
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
							<form.AppField name="bio">
								{(field) => (
									<field.TextareaField
										label="About you"
										rows={8}
										placeholder="e.g. 10 years in digital marketing helping 100+ brands grow. Expert in SEO, paid advertising, and content strategy."
										description={`At least ${BIO_MIN_LENGTH} characters.`}
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "specialization",
			eyebrow: "",
			title: "Your specialization",
			description:
				"The field you teach in. This decides where your courses appear and which reviewer picks up your application.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				v.teachingCategoryIds.length > 0 || v.customCategories.length > 0,
			blockedReason: () => "Pick at least one category",
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
							<form.AppField name="teachingCategoryIds">
								{(field) => (
									<field.MultiSelectField
										label="Specialization"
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
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "subjects",
			eyebrow: "",
			title: "What you'll teach",
			description: "The specific subjects and skills students will search for.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) => v.subjects.length > 0 && v.skills.length > 0,
			blockedReason: (v) => {
				const missing = [
					v.subjects.length === 0 && "at least one subject",
					v.skills.length === 0 && "at least one skill",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
							<form.AppField name="subjects">
								{(field) => (
									<field.MultiSelectField
										label="Subjects you want to teach"
										options={options?.subjects ?? []}
										description="Pick every subject you could teach."
									/>
								)}
							</form.AppField>
							<form.AppField name="skills">
								{(field) => (
									<field.MultiSelectField
										label="Skills"
										options={options?.skills ?? []}
										description="The teaching skills you bring."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "audience",
			eyebrow: "",
			title: "Who you'll teach",
			description: "The levels and languages you are comfortable teaching in.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				v.teachingLevels.length > 0 && v.teachingLanguages.length > 0,
			blockedReason: (v) => {
				const missing = [
					v.teachingLevels.length === 0 && "a teaching level",
					v.teachingLanguages.length === 0 && "a teaching language",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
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
					</CardContent>
				</Card>
			),
		},
		{
			key: "experience",
			eyebrow: "",
			title: "Your experience",
			description: "How long you have been teaching, and what you do now.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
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
					</CardContent>
				</Card>
			),
		},
		{
			key: "qualifications",
			eyebrow: "",
			title: "Your qualifications",
			description:
				"Add at least one. A scan of the certificate is optional, list the degree even if you do not have the paperwork to hand.",
			art: DocumentUploadArt,
			fullWidth: true,
			canAdvance: () => degreeCount > 0,
			blockedReason: () =>
				degreeCount === 0 ? "Add at least one qualification" : null,
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
							<DocumentEntryList
								documentType="academics"
								documents={documents}
								addLabel="Add a qualification"
								emptyHint="Add the degree, diploma or certificate that qualifies you to teach."
							/>
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "teaching-history",
			eyebrow: "",
			title: "Have you taught before?",
			description:
				"Either answer is fine, plenty of excellent instructors start here.",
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
				<Card>
					<CardContent>
						<FieldGroup>
							<form.AppField name="hasTaughtBefore">
								{(field) => (
									<field.YesNoField label="Have you taught before?" />
								)}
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
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "certifications",
			eyebrow: "",
			title: "Certifications",
			description:
				"Optional. Upload the certificate itself, applications with supporting documents are reviewed faster.",
			art: DocumentUploadArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<Card>
					<CardContent>
						<FieldGroup>
							<DocumentEntryList
								documentType="certificates"
								documents={documents}
								addLabel="Add a certification"
								emptyHint="Add any certification that backs up what you teach."
							/>
						</FieldGroup>
					</CardContent>
				</Card>
			),
		},
		{
			key: "availability",
			eyebrow: "",
			title: "Time and expectations",
			description:
				"This sets expectations on both sides. It does not lock you into anything, and it is not shown to students.",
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
				<Card>
					<CardContent>
						<FieldGroup>
							<form.AppField name="timeCommitment">
								{(field) => (
									<field.RadioGroupField
										label="Time commitment"
										options={options?.timeCommitments ?? []}
									/>
								)}
							</form.AppField>
							<form.AppField name="revenueExpectation">
								{(field) => (
									<field.TextField
										label="Revenue expectation"
										placeholder="e.g. NPR 40,000/month, or 60% per course"
										description="A range or a per-course rate is fine."
									/>
								)}
							</form.AppField>
						</FieldGroup>
					</CardContent>
				</Card>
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
