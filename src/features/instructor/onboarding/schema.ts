import * as z from "zod";

export const BIO_MIN_LENGTH = 50;
export const BIO_MAX_LENGTH = 1000;
export const HEADLINE_MAX_LENGTH = 60;

export const instructorOnboardingFormSchema = z.object({
	profileImage: z.string().min(1, "Profile photo is required"),
	headline: z
		.string()
		.min(1, "Headline is required")
		.max(
			HEADLINE_MAX_LENGTH,
			`Keep it under ${HEADLINE_MAX_LENGTH} characters`,
		),
	bio: z
		.string()
		.min(BIO_MIN_LENGTH, `Write at least ${BIO_MIN_LENGTH} characters`)
		.max(BIO_MAX_LENGTH, `Keep it under ${BIO_MAX_LENGTH} characters`),
	expertiseAreas: z
		.array(z.string().trim().min(1))
		.min(1, "Add at least one area of expertise"),
	yearsOfExperience: z.number().min(0).max(70),
	phoneNumber: z.string().length(10, "Phone number must be exactly 10 digits"),
	socialLinks: z.string(),
});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
