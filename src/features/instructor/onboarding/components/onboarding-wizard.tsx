"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOutIcon, SendIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AuthBrandPanel } from "#/components/auth/auth-split-layout";
import {
	Alert,
	AlertAction,
	AlertDescription,
	AlertTitle,
} from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Spinner } from "#/components/ui/spinner";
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
import { FormStepper } from "#/features/shared/courses/components/stepper/form-stepper";
import { useResubmitApplication } from "#/features/shared/instructor-review/mutations";
import { useSignOut } from "#/hooks/use-sign-out";
import { instructorDocumentsKeys } from "../constants";
import {
	EMPTY_KYC_DOCUMENT,
	EMPTY_KYC_VALUES,
	type IKycDocument,
	type IKycValues,
	missingKycFields,
} from "../kyc-fields";
import type { InstructorOnboardingFormSchema } from "../schema";
import { syncIdentityDocument } from "../services";
import type { IInstructorProfile } from "../types";
import {
	parseCommaList,
	shouldSyncIdentityDocument,
	toIdentityDocumentPayload,
	toOnboardingPayload,
} from "../utils";
import { getOnboardingSteps } from "./onboarding-steps";
import { useOnboardingWizardForm } from "./onboarding-wizard-form";

type WizardValues = InstructorOnboardingFormSchema;

export function OnboardingWizard({
	profile,
	onExitEditing,
	isEditingSubmission,
}: {
	profile: IInstructorProfile | undefined;
	onExitEditing: () => void;
	isEditingSubmission: boolean;
}) {
	const queryClient = useQueryClient();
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

	const persist = (
		values: WizardValues,
		step: number,
		kycValues: IKycValues,
		kycDoc: IKycDocument,
	) => {
		saveChain.current = saveChain.current.then(async () => {
			const payload = toOnboardingPayload(values, step, kycValues);
			if (hasDraft.current) {
				await updateMutation.mutateAsync({ payload });
			} else {
				await createMutation.mutateAsync({ payload });
				hasDraft.current = true;
			}
			if (shouldSyncIdentityDocument(kycDoc)) {
				await syncIdentityDocument(toIdentityDocumentPayload(kycDoc));
				await queryClient.invalidateQueries({
					queryKey: instructorDocumentsKeys.all,
				});
			}
		});
		return saveChain.current;
	};

	const form = useOnboardingWizardForm({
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
			additionalComments: profile?.additionalComments ?? "",
		} as WizardValues,
		onSubmit: async (value) => {
			await persist(value, steps.length, kyc, kycDocument);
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

	const steps = getOnboardingSteps({
		form,
		documents,
		categories,
		categoryOptions,
		kyc,
		kycDocument,
		onKycChange: (patch) => setKyc((prev) => ({ ...prev, ...patch })),
		onKycDocumentChange: (patch) =>
			setKycDocument((prev) => ({
				...prev,
				...patch,
				...(patch.metadata && {
					metadata: { ...prev.metadata, ...patch.metadata },
				}),
			})),
		degreeCount,
		teachingEntryCount,
		kycMissing,
	});

	const isPending =
		createMutation.isPending ||
		updateMutation.isPending ||
		submitMutation.isPending;

	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<div className="flex min-h-svh flex-1 flex-col">
				<header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b bg-background px-4 py-3 sm:px-6">
					<span className="text-sm font-medium text-muted-foreground">
						{isEditingSubmission
							? "Editing your submission"
							: isRejected
								? "Update your application"
								: "Become an instructor"}
					</span>
					<Button
						variant="ghost"
						className="h-10 px-3 sm:h-9"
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
								void persist(
									form.state.values,
									completed + 1,
									kyc,
									kycDocument,
								);
							}}
						/>
					)}
				</form.Subscribe>
			</div>
		</div>
	);
}
