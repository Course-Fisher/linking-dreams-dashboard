import * as z from "zod";

export const instructorOnboardingFormSchema = z.object({
	phoneNumber: z
		.string()
		.length(10, "Phone number must be at least 10 characters"),
	profileImage: z.string(),
});
export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
