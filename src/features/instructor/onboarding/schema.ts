import * as z from "zod";

export const instructorOnboardingFormSchema = z.object({
	profileImage: z.string().min(1, "Profile image is required"),
	phoneNumber: z.string().length(10, "Phone number must be 10 digits"),
	bio: z.string().min(1, "Bio is required"),
	expertiseAreas: z.string().default(""),
	yearsOfExperience: z.number().min(0).default(0),
});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
