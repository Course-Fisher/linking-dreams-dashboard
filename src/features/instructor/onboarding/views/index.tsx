"use client";

import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Spinner } from "#/components/ui/spinner";
import { AwaitingReviewState } from "#/features/instructor/onboarding/components/awaiting-review-state";
import { OnboardingWizard } from "#/features/instructor/onboarding/components/onboarding-wizard";
import { getProfileOptions } from "#/features/instructor/onboarding/queries";
import { useSignOut } from "#/hooks/use-sign-out";
import { Route } from "#/routes/_protected/onboarding";

const InstructorOnboardingView = () => {
	const navigate = useNavigate();
	const { data: profile, isLoading } = useQuery(getProfileOptions());
	const [isEditingSubmission, setIsEditingSubmission] = useState(false);
	const { step } = Route.useSearch();
	const handleStepChange = useCallback(
		(index: number) => {
			navigate({ to: "/onboarding", search: { step: index }, replace: true });
		},
		[navigate],
	);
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
			step={step}
			onStepChange={handleStepChange}
		/>
	);
};

export default InstructorOnboardingView;
