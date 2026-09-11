import { CircleAlertIcon, CircleCheckIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card";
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
	kycMissing,
	options,
}: OnboardingStepsDeps): StepDef<InstructorOnboardingFormSchema>[] {
	const steps: StepDef<InstructorOnboardingFormSchema>[] = [
		{
			key: "about",
			eyebrow: "",
			title: "About you",
			description:
				"How you appear to students, and the story reviewers read first.",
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
					<Card>
						<CardHeader>
							<CardTitle>Your details</CardTitle>
							<CardDescription>
								How students see you, and how we reach you.
							</CardDescription>
						</CardHeader>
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
												description="10 digits, for questions about this application."
											/>
										)}
									</form.AppField>
									<form.AppField name="location">
										{(field) => (
											<field.TextField
												label="Location"
												placeholder="e.g. Kathmandu, Nepal"
												description="Where you're based. Shown on your profile."
											/>
										)}
									</form.AppField>
								</FieldGroup>
							</FieldGroup>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Your story</CardTitle>
							<CardDescription>
								What you teach, what you've built, and why you're worth learning
								from.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<FieldGroup>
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
							</FieldGroup>
						</CardContent>
					</Card>
				</>
			),
		},
		{
			key: "teaching",
			eyebrow: "",
			title: "What you'll teach",
			description:
				"These decide where your courses appear and which reviewer picks up your application.",
			art: AudienceArt,
			fullWidth: true,
			canAdvance: (v) =>
				(v.teachingCategoryIds.length > 0 ||
					v.customCategories.some((c) => c.trim().length > 0)) &&
				v.teachingLevels.length > 0 &&
				v.teachingLanguages.length > 0,
			blockedReason: (v) => {
				const missing = [
					v.teachingCategoryIds.length === 0 &&
						!v.customCategories.some((c) => c.trim().length > 0) &&
						"a specialization",
					v.teachingLevels.length === 0 && "a teaching level",
					v.teachingLanguages.length === 0 && "a language",
				].filter((m): m is string => !!m);
				return missing.length ? `Add ${missing.join(", ")}` : null;
			},
			render: () => (
				<>
					<Card>
						<CardHeader>
							<CardTitle>Specialization</CardTitle>
							<CardDescription>The field you teach in.</CardDescription>
						</CardHeader>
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
											label="Not listed?"
											addLabel="Add specialization"
											placeholder="e.g. Ethical Hacking"
											description="Name any field that isn't in the list. A reviewer sets it up when your application is approved."
										/>
									)}
								</form.AppField>
							</FieldGroup>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Levels and languages</CardTitle>
							<CardDescription>
								Who you're comfortable teaching.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<FieldGroup>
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
												label="Languages"
												options={options?.teachingLanguages ?? []}
											/>
										)}
									</form.AppField>
								</FieldGroup>
							</FieldGroup>
						</CardContent>
					</Card>
				</>
			),
		},
		{
			key: "credentials",
			eyebrow: "",
			title: "Your background",
			description:
				"One qualification is required. Everything else here is optional.",
			art: DocumentUploadArt,
			fullWidth: true,
			canAdvance: () => degreeCount > 0,
			blockedReason: () =>
				degreeCount === 0 ? "Add at least one qualification" : null,
			render: () => (
				<>
					<Card>
						<CardHeader>
							<CardTitle>Experience</CardTitle>
							<CardDescription>
								How long you've taught, and what you do now.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<FieldGroup>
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
							</FieldGroup>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Qualifications</CardTitle>
							<CardDescription>
								Add at least one. The certificate scan is optional.
							</CardDescription>
						</CardHeader>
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

					<Card>
						<CardHeader>
							<CardTitle>Certifications (optional)</CardTitle>
							<CardDescription>Upload the certificate itself.</CardDescription>
						</CardHeader>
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
		{
			key: "availability",
			eyebrow: "",
			title: "Time and expectations",
			description:
				"This sets expectations on both sides. It doesn't lock you into anything, and it isn't shown to students.",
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
				</>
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
