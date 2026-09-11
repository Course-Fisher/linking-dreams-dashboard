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
	phoneNumber: z.string().length(10, "Phone number must be exactly 10 digits"),
	location: z.string().min(1, "Tell us where you're based"),

	currentOccupation: z.string(),
	yearsOfExperience: z.number().min(0).max(70),

	teachingCategoryIds: z.array(z.string()),
	customCategories: z.array(z.string()),
	teachingLevels: z
		.array(z.string())
		.min(1, "Choose at least one teaching level"),
	teachingLanguages: z.array(z.string()).min(1, "Choose at least one language"),

	timeCommitment: z.string().min(1, "Tell us how much time you can give"),
	revenueExpectation: z.string().min(1, "Tell us your revenue expectation"),
});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
