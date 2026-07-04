"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { BookIcon, LogOutIcon, PhoneIcon, SendIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import { Input } from "#/components/ui/input";
import { Spinner } from "#/components/ui/spinner";
import { AwaitingReviewState } from "#/features/instructor/onboarding/components/awaiting-review-state";
import { BrandLogo } from "#/features/instructor/onboarding/components/brand-logo";
import {
	ApplicationRejectedArt,
	OnboardingSidebarArt,
	ProfileHeroArt,
} from "#/features/instructor/onboarding/components/onboarding-illustrations";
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
	const formRef = useRef<HTMLFormElement>(null);
	const handleSignOut = useSignOut();
	const isRejected = profile?.verificationStatus === "rejected";

	useEffect(() => {
		if (profile?.verificationStatus === "approved") {
			navigate({ to: "/instructor" });
		}
	}, [profile, navigate]);

	const createMutation = useCreateProfile();
	const updateMutation = useUpdateProfile();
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

	if (profile?.verificationStatus === "pending")
		return <AwaitingReviewState profile={profile} onSignOut={handleSignOut} />;
	if (profile?.verificationStatus === "approved") return null;

	return (
		<div className="flex min-h-dvh flex-col md:flex-row">
			{/* ── Left sidebar ── */}
			<aside className="relative hidden overflow-hidden md:sticky md:top-0 md:flex md:h-dvh md:w-68 lg:w-76 flex-col justify-between bg-primary p-8 text-primary-foreground">
				{/* decorative depth */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 overflow-hidden"
				>
					<div className="absolute -top-16 -right-20 size-56 rounded-full bg-primary-foreground/10 blur-2xl" />
					<div className="absolute top-1/3 -left-16 size-48 rounded-full bg-primary-foreground/5 blur-2xl" />
				</div>

				<div className="relative z-10">
					<div className="mb-10 flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-foreground/15">
							<BookIcon className="size-4" />
						</div>
						<span className="font-semibold text-sm">Linking Dreams</span>
					</div>

					<h2 className="text-lg font-semibold leading-tight">
						{isRejected ? "Update your application" : "Become an instructor"}
					</h2>
					<p className="mt-1.5 text-sm text-primary-foreground/55">
						{isRejected
							? "Review the feedback and resubmit."
							: "Complete your profile to submit your application."}
					</p>
				</div>

				<div className="relative z-10 space-y-3">
					<OnboardingSidebarArt className="mb-1 opacity-90" />
					<p className="text-xs text-primary-foreground/35 leading-relaxed">
						Share your knowledge with thousands of learners across Nepal.
					</p>
					<Button
						variant="ghost"
						size="sm"
						onClick={handleSignOut}
						className="w-full justify-start text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10"
					>
						<LogOutIcon className="size-4" />
						Sign out
					</Button>
				</div>
			</aside>

			{/* ── Right form panel ── */}
			<main className="flex flex-1 flex-col items-center justify-center min-h-dvh px-4 py-8 sm:px-10 sm:py-10">
				<div className="w-full max-w-lg">
					{/* Mobile header */}
					<div className="mb-8 flex items-center justify-between md:hidden">
						<BrandLogo />
						<Button variant="ghost" size="sm" onClick={handleSignOut}>
							<LogOutIcon className="size-4" />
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

					<div className="mb-8">
						{!isRejected && (
							<ProfileHeroArt className="mb-4 w-32 sm:w-44 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500" />
						)}
						<h1 className="text-2xl font-semibold tracking-tight">
							{STEP_TITLE}
						</h1>
						<p className="mt-1.5 text-sm text-muted-foreground">
							{STEP_DESCRIPTION}
						</p>
					</div>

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
													className="max-w-48"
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
													Phone number{" "}
													<span className="text-destructive">*</span>
												</FieldLabel>
												<div className="relative">
													<PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
													<Input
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
														className="pl-9"
													/>
												</div>
												<FieldDescription>
													10-digit Nepali mobile number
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
						<div className="mt-8 flex justify-end">
							<Button
								type="submit"
								disabled={isPending}
								className="w-full sm:w-auto"
							>
								{isPending ? <Spinner /> : <SendIcon className="size-4" />}
								{isRejected ? "Resubmit for Review" : "Submit for Review"}
							</Button>
						</div>
					</form>
				</div>
			</main>
		</div>
	);
};

export default InstructorOnboardingView;
