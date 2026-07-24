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
import {
	FormStepper,
	type StepDef,
} from "#/features/shared/courses/components/stepper/form-stepper";
import {
	AudienceArt,
	LinkArt,
} from "#/features/shared/courses/components/stepper/illustrations";
import { useResubmitApplication } from "#/features/shared/instructor-review/mutations";
import { useSignOut } from "#/hooks/use-sign-out";
import { DocumentList } from "../components/document-list";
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
	BIO_MAX_LENGTH,
	BIO_MIN_LENGTH,
	HEADLINE_MAX_LENGTH,
	type InstructorOnboardingFormSchema,
	instructorOnboardingFormSchema,
} from "../schema";
import type { ICreateProfilePayload, IInstructorProfile } from "../types";
import { parseExpertiseAreas, serializeExpertiseAreas } from "../utils";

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
	expertiseAreas: serializeExpertiseAreas(values.expertiseAreas),
	yearsOfExperience: values.yearsOfExperience,
	phoneNumber: values.phoneNumber,
	socialLinks: values.socialLinks,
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
			expertiseAreas: parseExpertiseAreas(profile?.expertiseAreas),
			yearsOfExperience: profile?.yearsOfExperience ?? 0,
			phoneNumber: profile?.phoneNumber ?? "",
			socialLinks: profile?.socialLinks ?? "",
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

	const steps: StepDef<WizardValues>[] = [
		{
			key: "identity",
			eyebrow: "About you",
			title: "Put a face to your name",
			description:
				"Students are far likelier to enrol with an instructor they can see. A clear headshot and a one-line headline do most of that work.",
			art: ProfileHeroArt,
			canAdvance: (v) => !!v.profileImage && v.headline.trim().length > 0,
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
							label="Bio"
							rows={8}
							placeholder="I'm a frontend engineer with 8 years building design systems at…"
							description={`At least ${BIO_MIN_LENGTH} characters, up to ${BIO_MAX_LENGTH}.`}
						/>
					)}
				</form.AppField>
			),
		},
		{
			key: "expertise",
			eyebrow: "Experience",
			title: "What do you teach?",
			description:
				"Add the subjects you can teach confidently. These help us route your application to the right reviewer.",
			art: AudienceArt,
			canAdvance: (v) =>
				v.expertiseAreas.filter((area) => area.trim().length > 0).length > 0,
			render: () => (
				<>
					<form.AppField name="expertiseAreas">
						{(field) => (
							<field.StringListField
								label="Areas of expertise"
								placeholder="e.g. React"
								addLabel="Add an area"
								description="One subject per line."
							/>
						)}
					</form.AppField>
					<form.AppField name="yearsOfExperience">
						{(field) => (
							<field.NumberField
								label="Years of experience"
								min={0}
								max={70}
								description="Teaching or professional experience, 0 is fine if you're just starting."
							/>
						)}
					</form.AppField>
				</>
			),
		},
		{
			key: "contact",
			eyebrow: "Contact",
			title: "How can we reach you?",
			description:
				"We use your phone number only for questions about this application. Links are optional but help reviewers verify your background.",
			art: LinkArt,
			canAdvance: (v) => v.phoneNumber.length === 10,
			render: () => (
				<>
					<form.AppField name="phoneNumber">
						{(field) => (
							<field.TextField
								label="Phone number"
								type="tel"
								placeholder="98XXXXXXXX"
								description="10 digits."
							/>
						)}
					</form.AppField>
					<form.AppField name="socialLinks">
						{(field) => (
							<field.TextareaField
								label="Links"
								rows={3}
								placeholder="https://github.com/you, https://linkedin.com/in/you"
								description="Optional, portfolio, LinkedIn, GitHub, YouTube."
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
			title: "Back up your credentials",
			description:
				"Optional, but applications with supporting documents are reviewed faster. Degrees, certifications, or an ID all help.",
			art: DocumentUploadArt,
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
								documentCount={documents.length}
							/>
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
