import { createFileRoute } from "@tanstack/react-router";
import * as z from "zod";
import InstructorOnboardingView from "#/features/instructor/onboarding/views";

const searchSchema = z.object({
	step: z.coerce.number().int().min(0).optional(),
});

export const Route = createFileRoute("/_protected/onboarding")({
	validateSearch: (search) => searchSchema.parse(search),
	component: InstructorOnboardingView,
});
