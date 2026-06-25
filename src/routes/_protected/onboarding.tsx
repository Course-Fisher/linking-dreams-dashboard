import { createFileRoute } from "@tanstack/react-router";
import InstructorOnboardingView from "#/features/instructor/onboarding/views";

export const Route = createFileRoute("/_protected/onboarding")({
	component: InstructorOnboardingView,
});
