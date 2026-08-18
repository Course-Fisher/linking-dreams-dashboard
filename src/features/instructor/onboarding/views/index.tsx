"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LogOutIcon, SendIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AuthBrandPanel } from "#/components/auth/auth-split-layout";
import { useAppForm } from "#/components/form";
import {
	Alert,
	AlertAction,
	AlertDescription,
	AlertTitle,
} from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	FieldDescription,
	FieldGroup,
	FieldLegend,
	FieldSet,
} from "#/components/ui/field";
import { Spinner } from "#/components/ui/spinner";
import { AwaitingReviewState } from "#/features/instructor/onboarding/components/awaiting-review-state";
import {
	DocumentUploadArt,
	ProfileHeroArt,
	ReviewPendingArt,
} from "#/features/instructor/onboarding/components/onboarding-illustrations";
import {
	useCreateProfile,
	useSubmitProfile,
	useUpdateProfile,
} from "#/features/instructor/onboarding/mutations";
import {
	getDocumentsOptions,
	getProfileOptions,
} from "#/features/instructor/onboarding/queries";
import { getCategoriesOptions } from "#/features/shared/categories/queries";
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import { AudienceArt } from "#/features/shared/courses/components/stepper/illustrations";
import { useResubmitApplication } from "#/features/shared/instructor-review/mutations";
import { useSignOut } from "#/hooks/use-sign-out";
import { DocumentList } from "../components/document-list";
import { DocumentEntryList } from "../components/entry-list";
import { KycStep } from "../components/kyc-step";
import { ReviewSummary } from "../components/review-summary";
import { UploadDocumentDialog } from "../components/upload-dialog";
import {
	EMPTY_KYC_DOCUMENT,
	EMPTY_KYC_VALUES,
	type IKycDocument,
	type IKycValues,
	missingKycFields,
} from "../kyc-fields";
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
	instructorOnboardingFormSchema,
} from "../schema";
import type { ICreateProfilePayload, IInstructorProfile } from "../types";
import { parseCommaList, serializeCommaList } from "../utils";

type WizardValues = InstructorOnboardingFormSchema;

const toPayload = (
	values: WizardValues,
	onboardingStep: number,
	kyc: IKycValues,
): ICreateProfilePayload => ({
	legalName: kyc.legalName,
	dateOfBirth: kyc.dateOfBirth || undefined,
	addressLine: kyc.addressLine,
	city: kyc.city,
	state: kyc.state,
	postalCode: kyc.postalCode,
	country: kyc.country,

	profileImage: values.profileImage,
	headline: values.headline,
	bio: values.bio,
	phoneNumber: values.phoneNumber,
	gender: values.gender,

	currentOccupation: values.currentOccupation,
	currentOrganization: values.currentOrganization,
	jobTitle: values.jobTitle,
	yearsOfExperience: values.yearsOfExperience,
	yearsOfIndustryExperience: values.yearsOfIndustryExperience,
	linkedinUrl: values.linkedinUrl,
	websiteUrl: values.websiteUrl,
	socialLinks: values.socialLinks,

	expertiseAreas: serializeCommaList(values.expertiseAreas),
	subjects: serializeCommaList(values.subjects),
	skills: serializeCommaList(values.skills),
	customCategories: serializeCommaList(values.customCategories),
	teachingCategoryIds: values.teachingCategoryIds.map(Number),
	teachingLevels: values.teachingLevels,
	teachingLanguages: values.teachingLanguages,

	certificationsSummary: values.certificationsSummary,
	portfolioLinks: values.portfolioLinks,

	...(values.hasTaughtBefore !== null && {
		hasTaughtBefore: values.hasTaughtBefore,
	}),
	...(values.hasComputer !== null && { hasComputer: values.hasComputer }),
	...(values.hasStableInternet !== null && {
		hasStableInternet: values.hasStableInternet,
	}),

	preferredTimeSlots: values.preferredTimeSlots,
	timeCommitment: values.timeCommitment,
	revenueExpectation: values.revenueExpectation,
	referenceNumber: values.referenceNumber,
	additionalComments: values.additionalComments,

	onboardingStep,
});

function OnboardingWizard({
	profile,
	onExitEditing,
	isEditingSubmission,
}: {
	profile: IInstructorProfile | undefined;
	onExitEditing: () => void;
	isEditingSubmission: boolean;
}) {
	const handleSignOut = useSignOut();
	const isRejected = profile?.verificationStatus === "rejected";
	const resubmit = useResubmitApplication();
	const needsSubmit = profile?.verificationStatus !== "pending";

	const { data: documents = [] } = useQuery({
		...getDocumentsOptions(),
		enabled: !!profile,
	});
	const { data: categories = [] } = useQuery(getCategoriesOptions());

	const [kyc, setKyc] = useState<IKycValues>(() => ({
		...EMPTY_KYC_VALUES,
		legalName: profile?.legalName ?? "",
		dateOfBirth: profile?.dateOfBirth ?? "",
		addressLine: profile?.addressLine ?? "",
		city: profile?.city ?? "",
		state: profile?.state ?? "",
		postalCode: profile?.postalCode ?? "",
		country: profile?.country ?? "",
	}));

	const identityDocument = documents.find((d) => d.documentType === "personal");
	const [kycDocument, setKycDocument] =
		useState<IKycDocument>(EMPTY_KYC_DOCUMENT);
	const identityDocumentId = identityDocument?.id;
	// biome-ignore lint/correctness/useExhaustiveDependencies: keyed on the row id so re-seeding happens once per document, not on every files/metadata render.
	useEffect(() => {
		if (!identityDocument) return;
		const meta = (identityDocument.metadata ?? {}) as Record<string, string>;
		const { idType = "", idNumber = "", ...rest } = meta;
		setKycDocument({
			idType,
			idNumber,
			frontUrl: identityDocument.files[0]?.url ?? "",
			backUrl: identityDocument.files[1]?.url ?? "",
			metadata: rest,
		});
	}, [identityDocumentId]);

	const kycMissing = missingKycFields(kyc, kycDocument);
	const degreeCount = documents.filter(
		(d) => d.documentType === "academics",
	).length;
	const teachingEntryCount = documents.filter(
		(d) => d.documentType === "teaching",
	).length;

	const createMutation = useCreateProfile();
	const updateMutation = useUpdateProfile({ silent: true });
	const submitMutation = useSubmitProfile();

	const hasDraft = useRef(!!profile);
	const saveChain = useRef<Promise<unknown>>(Promise.resolve());

	const persist = (values: WizardValues, step: number) => {
		saveChain.current = saveChain.current.then(async () => {
			const payload = toPayload(values, step, kyc);
			if (hasDraft.current) {
				await updateMutation.mutateAsync({ payload });
				return;
			}
			await createMutation.mutateAsync({ payload });
			hasDraft.current = true;
		});
		return saveChain.current;
	};

	const form = useAppForm({
		defaultValues: {
			profileImage: profile?.profileImage ?? "",
			headline: profile?.headline ?? "",
			bio: profile?.bio ?? "",
			phoneNumber: profile?.phoneNumber ?? "",
			gender: profile?.gender ?? "",

			currentOccupation: profile?.currentOccupation ?? "",
			currentOrganization: profile?.currentOrganization ?? "",
			jobTitle: profile?.jobTitle ?? "",
			yearsOfExperience: profile?.yearsOfExperience ?? 0,
			yearsOfIndustryExperience: profile?.yearsOfIndustryExperience ?? 0,
			linkedinUrl: profile?.linkedinUrl ?? "",
			websiteUrl: profile?.websiteUrl ?? "",
			socialLinks: profile?.socialLinks ?? "",

			expertiseAreas: parseCommaList(profile?.expertiseAreas),
			subjects: parseCommaList(profile?.subjects),
			skills: parseCommaList(profile?.skills),
			customCategories: parseCommaList(profile?.customCategories),
			teachingCategoryIds: (profile?.teachingCategoryIds ?? []).map(String),
			teachingLevels: profile?.teachingLevels ?? [],
			teachingLanguages: profile?.teachingLanguages ?? [],

			certificationsSummary: profile?.certificationsSummary ?? "",
			portfolioLinks: profile?.portfolioLinks ?? "",
			hasTaughtBefore: profile?.hasTaughtBefore ?? null,

			preferredTimeSlots: profile?.preferredTimeSlots ?? [],
			timeCommitment: profile?.timeCommitment ?? "",
			hasComputer: profile?.hasComputer ?? null,
			hasStableInternet: profile?.hasStableInternet ?? null,
			revenueExpectation: profile?.revenueExpectation ?? "",
			referenceNumber: profile?.referenceNumber ?? "",
			additionalComments: profile?.additionalComments ?? "",
		} as WizardValues,
		validators: { onSubmit: instructorOnboardingFormSchema },
		onSubmit: async ({ value }) => {
			await persist(value, steps.length);
			if (needsSubmit) {
				await submitMutation.mutateAsync();
				return;
			}
			onExitEditing();
		},
	});

	const categoryOptions = categories.map((category) => ({
		value: String(category.id),
		label: category.title,
	}));

	const steps: StepDef<WizardValues>[] = [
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
				v.teachingLevels.length > 0 &&
				v.teachingLanguages.length > 0 &&
				(v.teachingCategoryIds.length > 0 || v.customCategories.length > 0),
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
				!!v.timeCommitment &&
				v.revenueExpectation.trim().length > 0 &&
				v.referenceNumber.trim().length > 0,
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
					<form.AppField name="referenceNumber">
						{(field) => (
							<field.TextField
								label="Reference number"
								placeholder="If someone referred you, their reference number"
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
			render: () => (
				<KycStep
					values={kyc}
					document={kycDocument}
					onChange={(patch) => setKyc((prev) => ({ ...prev, ...patch }))}
					onDocumentChange={(patch) =>
						setKycDocument((prev) => ({ ...prev, ...patch }))
					}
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
		{
			key: "review",
			eyebrow: "Review",
			title: "Check it over",
			description:
				"This is what our reviewers will see. You'll get an email once your application has been looked at.",
			art: ReviewPendingArt,
			fullWidth: true,
			canAdvance: () => true,
			render: () => (
				<form.Subscribe selector={(s) => [s.values, s.errorMap] as const}>
					{([values, errorMap]) => (
						<div className="flex flex-col gap-4">
							{!!errorMap.onSubmit && (
								<Alert variant="destructive">
									<AlertTitle>Some details need fixing</AlertTitle>
									<AlertDescription>
										Step back through the wizard to complete the highlighted
										fields.
									</AlertDescription>
								</Alert>
							)}
							<ReviewSummary
								values={values as WizardValues}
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
					)}
				</form.Subscribe>
			),
		},
	];

	const isPending =
		createMutation.isPending ||
		updateMutation.isPending ||
		submitMutation.isPending;

	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<div className="flex min-h-svh flex-1 flex-col">
				<header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
					<span className="text-sm font-medium text-muted-foreground">
						{isEditingSubmission
							? "Editing your submission"
							: isRejected
								? "Update your application"
								: "Become an instructor"}
					</span>
					<Button
						variant="ghost"
						size="sm"
						onClick={isEditingSubmission ? onExitEditing : handleSignOut}
					>
						{!isEditingSubmission && <LogOutIcon data-icon="inline-start" />}
						{isEditingSubmission ? "Cancel" : "Sign out"}
					</Button>
				</header>

				{isRejected && (
					<Alert variant="destructive" className="mx-4 mb-3 w-auto sm:mx-6">
						<AlertTitle>Application needs changes</AlertTitle>
						{profile?.rejectionReason && (
							<AlertDescription>{profile.rejectionReason}</AlertDescription>
						)}
						<AlertAction>
							<Button
								size="sm"
								disabled={resubmit.isPending}
								onClick={() => resubmit.mutate(undefined)}
							>
								{resubmit.isPending && <Spinner />}
								Re-apply
							</Button>
						</AlertAction>
					</Alert>
				)}

				<form.Subscribe selector={(s) => s.values}>
					{(values) => (
						<FormStepper<WizardValues>
							steps={steps}
							values={values as WizardValues}
							eyebrow={isRejected ? "Resubmit" : "Instructor application"}
							submitLabel={
								isEditingSubmission
									? "Save changes"
									: isRejected
										? "Resubmit for review"
										: "Submit for review"
							}
							submitIcon={<SendIcon className="size-4" />}
							pendingLabel="Submitting…"
							isPending={isPending}
							onComplete={() => form.handleSubmit()}
							onCancel={isEditingSubmission ? onExitEditing : handleSignOut}
							cancelLabel={isEditingSubmission ? "Cancel" : "Sign out"}
							className="m-0 h-auto min-h-0 flex-1 rounded-none border-t"
							initialIndex={
								profile?.verificationStatus === "draft"
									? profile.onboardingStep
									: 0
							}
							onStepComplete={(completed) => {
								void persist(form.state.values, completed + 1);
							}}
						/>
					)}
				</form.Subscribe>
			</div>
		</div>
	);
}

const InstructorOnboardingView = () => {
	const navigate = useNavigate();
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const [isEditingSubmission, setIsEditingSubmission] = useState(false);
	const handleSignOut = useSignOut();

	useEffect(() => {
		if (profile?.verificationStatus === "approved") {
			navigate({ to: "/instructor" });
		}
	}, [profile, navigate]);

	if (isLoading) {
		return (
			<div className="flex min-h-dvh items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	if (profile?.verificationStatus === "approved") return null;

	if (profile?.verificationStatus === "pending" && !isEditingSubmission) {
		return (
			<AwaitingReviewState
				profile={profile}
				onSignOut={handleSignOut}
				onEdit={() => setIsEditingSubmission(true)}
			/>
		);
	}

	return (
		<OnboardingWizard
			profile={profile}
			isEditingSubmission={isEditingSubmission}
			onExitEditing={() => setIsEditingSubmission(false)}
		/>
	);
};

export default InstructorOnboardingView;
