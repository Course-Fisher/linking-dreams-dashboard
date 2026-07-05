"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { LogOutIcon, PhoneIcon, SendIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
	AuthBrandPanel,
	AuthFormHeader,
	AuthFormPanel,
} from "#/components/auth/auth-split-layout";
import { useAppForm } from "#/components/form";
import { AttachmentImageUpload } from "#/components/shared/attachment-image-upload";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "#/components/ui/field";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "#/components/ui/input-group";
import { Spinner } from "#/components/ui/spinner";
import { AwaitingReviewState } from "#/features/instructor/onboarding/components/awaiting-review-state";
import { ApplicationRejectedArt } from "#/features/instructor/onboarding/components/onboarding-illustrations";
import {
	useCreateProfile,
	useUpdateProfile,
} from "#/features/instructor/onboarding/mutations";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { useSignOut } from "#/hooks/use-sign-out";
import { instructorOnboardingFormSchema } from "../schema";

/**
 * Onboarding currently collects only a profile photo and phone number — enough
 * to identify the instructor for review. Bio/credentials/documents are
 * gathered later from the instructor profile page once approved.
 */
const STEP_TITLE = "Set up your profile";
const STEP_DESCRIPTION =
	"A clear photo and phone number help students connect with you.";

const InstructorOnboardingView = () => {
	const navigate = useNavigate();
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	// Pending submissions show the review screen by default; "Edit submission"
	// flips this to reopen the form until the update saves.
	const [isEditingSubmission, setIsEditingSubmission] = useState(false);
	const formRef = useRef<HTMLFormElement>(null);
	const handleSignOut = useSignOut();
	const isRejected = profile?.verificationStatus === "rejected";

	useEffect(() => {
		if (profile?.verificationStatus === "approved") {
			navigate({ to: "/instructor" });
		}
	}, [profile, navigate]);

	const createMutation = useCreateProfile();
	const updateMutation = useUpdateProfile({
		onSuccess: () => setIsEditingSubmission(false),
	});
	const isPending = createMutation.isPending || updateMutation.isPending;

	const form = useAppForm({
		defaultValues: {
			profileImage: profile?.profileImage ?? "",
			phoneNumber: profile?.phoneNumber ?? "",
			bio: profile?.bio ?? "",
			expertiseAreas: profile?.expertiseAreas ?? "",
			yearsOfExperience: profile?.yearsOfExperience ?? 0,
		},
		validators: { onSubmit: instructorOnboardingFormSchema },
		onSubmit: async ({ value }) => {
			if (profile) {
				updateMutation.mutate({ payload: value });
			} else {
				createMutation.mutate({ payload: value });
			}
		},
	});

	const clearFieldError = (field: string) =>
		setFieldErrors((prev) => {
			const next = { ...prev };
			delete next[field];
			return next;
		});

	const validateAndSubmit = () => {
		const values = form.state.values;
		const errors: Record<string, string> = {};

		if (!values.profileImage) errors.profileImage = "Profile image is required";
		if (!values.phoneNumber || values.phoneNumber.length !== 10)
			errors.phoneNumber = "Phone number must be exactly 10 digits";

		setFieldErrors(errors);
		if (Object.keys(errors).length === 0) {
			form.handleSubmit();
		} else {
			// Move focus to the first invalid control so keyboard / screen-reader
			// users land on the problem rather than just hearing it announced.
			requestAnimationFrame(() => {
				formRef.current
					?.querySelector<HTMLElement>('[aria-invalid="true"]')
					?.focus();
			});
		}
	};

	if (isLoading) {
		return (
			<div className="flex min-h-dvh items-center justify-center">
				<Spinner className="size-8" />
			</div>
		);
	}

	if (profile?.verificationStatus === "pending" && !isEditingSubmission)
		return (
			<AwaitingReviewState
				profile={profile}
				onSignOut={handleSignOut}
				onEdit={() => setIsEditingSubmission(true)}
			/>
		);
	if (profile?.verificationStatus === "approved") return null;

	return (
		<div className="flex min-h-svh">
			<AuthBrandPanel />
			<AuthFormPanel contentClassName="max-w-md">
				<div className="mb-2 flex justify-end">
					<Button variant="ghost" size="sm" onClick={handleSignOut}>
						<LogOutIcon data-icon="inline-start" />
						Sign out
					</Button>
				</div>

				{isRejected && (
					<div className="mb-6 flex flex-col items-center gap-3 text-center motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
						<ApplicationRejectedArt className="w-36 sm:w-48" />
						{profile?.rejectionReason && (
							<Alert variant="destructive" className="text-left">
								<AlertTitle>Application needs changes</AlertTitle>
								<AlertDescription>{profile.rejectionReason}</AlertDescription>
							</Alert>
						)}
					</div>
				)}

				<AuthFormHeader
					kicker={
						isEditingSubmission
							? "Update your submission"
							: isRejected
								? "Update your application"
								: "Become an instructor"
					}
					title={STEP_TITLE}
					description={STEP_DESCRIPTION}
				/>

				<form
					ref={formRef}
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						validateAndSubmit();
					}}
				>
					<div className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-3 motion-safe:duration-300">
						<FieldGroup>
							<form.AppField name="profileImage">
								{(field) => {
									const hasError = !!fieldErrors.profileImage;
									return (
										<Field data-invalid={hasError}>
											<FieldLabel>
												Profile photo{" "}
												<span className="text-destructive">*</span>
											</FieldLabel>
											<AttachmentImageUpload
												value={field.state.value}
												onChange={(v) => {
													field.handleChange(v);
													clearFieldError("profileImage");
												}}
												onRemove={() => {
													field.handleChange("");
													clearFieldError("profileImage");
												}}
												folder="instructor-profiles"
											/>
											{hasError && (
												<FieldError
													errors={[{ message: fieldErrors.profileImage }]}
												/>
											)}
										</Field>
									);
								}}
							</form.AppField>

							<form.AppField name="phoneNumber">
								{(field) => {
									const hasError = !!fieldErrors.phoneNumber;
									return (
										<Field data-invalid={hasError}>
											<FieldLabel htmlFor={field.name}>
												Phone number <span className="text-destructive">*</span>
											</FieldLabel>
											<InputGroup>
												<InputGroupAddon>
													<PhoneIcon />
												</InputGroupAddon>
												<InputGroupInput
													id={field.name}
													name={field.name}
													value={field.state.value}
													onBlur={field.handleBlur}
													onChange={(e) => {
														// Keep digits only and cap at 10 so the value can
														// never disagree with the "10-digit" rule.
														const digits = e.target.value
															.replace(/\D/g, "")
															.slice(0, 10);
														field.handleChange(digits);
														clearFieldError("phoneNumber");
													}}
													type="tel"
													inputMode="numeric"
													autoComplete="tel"
													maxLength={10}
													aria-invalid={hasError}
													placeholder="98XXXXXXXX"
												/>
											</InputGroup>
											<FieldDescription>
												Phone number is mandatory.
											</FieldDescription>
											{hasError && (
												<FieldError
													errors={[{ message: fieldErrors.phoneNumber }]}
												/>
											)}
										</Field>
									);
								}}
							</form.AppField>
						</FieldGroup>
					</div>

					{/*── Submit ── */}
					<div className="mt-8 flex flex-col-reverse justify-end gap-2 sm:flex-row">
						{isEditingSubmission && (
							<Button
								type="button"
								variant="ghost"
								disabled={isPending}
								onClick={() => setIsEditingSubmission(false)}
							>
								Cancel
							</Button>
						)}
						<Button
							type="submit"
							disabled={isPending}
							className="w-full sm:w-auto"
						>
							{isPending ? <Spinner /> : <SendIcon className="size-4" />}
							{isEditingSubmission
								? "Save Changes"
								: isRejected
									? "Resubmit for Review"
									: "Submit for Review"}
						</Button>
					</div>
				</form>
			</AuthFormPanel>
		</div>
	);
};

export default InstructorOnboardingView;
