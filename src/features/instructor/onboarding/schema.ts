import * as z from "zod";
export const BIO_MIN_LENGTH = 50;
export const BIO_MAX_LENGTH = 1000;
export const HEADLINE_MAX_LENGTH = 60;

export const instructorOnboardingFormSchema = z
	.object({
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
		phoneNumber: z
			.string()
			.length(10, "Phone number must be exactly 10 digits"),
		location: z.string().min(1, "Tell us where you're based"),

		currentOccupation: z.string(),
		yearsOfExperience: z.number().min(0).max(70),

		subjects: z
			.array(z.string().trim().min(1))
			.min(1, "Add at least one subject you want to teach"),
		skills: z.array(z.string().trim().min(1)).min(1, "Add at least one skill"),
		teachingCategoryIds: z.array(z.string()),
		customCategories: z.array(z.string().trim().min(1)),
		teachingLevels: z
			.array(z.string())
			.min(1, "Choose at least one teaching level"),
		teachingLanguages: z
			.array(z.string())
			.min(1, "Choose at least one language"),

		hasTaughtBefore: z.boolean().nullable(),

		certificationsSummary: z.string(),
		portfolioLinks: z.string(),

		timeCommitment: z.string().min(1, "Tell us how much time you can give"),
		revenueExpectation: z.string().min(1, "Tell us your revenue expectation"),
	})
	.refine((v) => v.hasTaughtBefore !== null, {
		message: "Let us know whether you have taught before",
		path: ["hasTaughtBefore"],
	});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
