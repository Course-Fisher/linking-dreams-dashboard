import * as z from "zod";

export const instructorOnboardingFormSchema = z.object({
	bio: z.string().min(10, "Bio must be at least 10 characters"),
	qualifications: z.string(),
	expertiseAreas: z.string(),
	yearsOfExperience: z.number().min(0),
	socialLinks: z.string(),
	phoneNumber: z.string().length(10, "Phone number must be 10 digits"),
	profileImage: z.string().min(1, "Profile image is required"),
});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
