import * as z from "zod";
import {
	GENDERS,
	TEACHING_LANGUAGES,
	TEACHING_LEVELS,
	TIME_COMMITMENTS,
	TIME_SLOTS,
} from "./onboarding-fields";

export const BIO_MIN_LENGTH = 50;
export const BIO_MAX_LENGTH = 1000;
export const HEADLINE_MAX_LENGTH = 60;

const values = (options: readonly { value: string }[]) =>
	options.map((o) => o.value);

const optionalUrl = z
	.string()
	.trim()
	.refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), {
		message: "Enter a full URL, starting with http:// or https://",
	});

const optionalEnum = (options: readonly { value: string }[]) =>
	z.string().refine((v) => v === "" || values(options).includes(v), {
		message: "Choose one of the listed options",
	});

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
		gender: optionalEnum(GENDERS),

		currentOccupation: z.string(),
		currentOrganization: z.string(),
		jobTitle: z.string(),
		yearsOfExperience: z.number().min(0).max(70),
		yearsOfIndustryExperience: z.number().min(0).max(70),
		linkedinUrl: optionalUrl,
		websiteUrl: optionalUrl,
		socialLinks: z.string(),

		expertiseAreas: z
			.array(z.string().trim().min(1))
			.min(1, "Add at least one area of expertise"),
		subjects: z
			.array(z.string().trim().min(1))
			.min(1, "Add at least one subject you want to teach"),
		skills: z.array(z.string().trim().min(1)).min(1, "Add at least one skill"),
		teachingCategoryIds: z.array(z.string()),
		customCategories: z.array(z.string().trim().min(1)),
		teachingLevels: z
			.array(z.enum(values(TEACHING_LEVELS) as [string, ...string[]]))
			.min(1, "Choose at least one teaching level"),
		teachingLanguages: z
			.array(z.enum(values(TEACHING_LANGUAGES) as [string, ...string[]]))
			.min(1, "Choose at least one language"),

		certificationsSummary: z.string(),
		portfolioLinks: z.string(),

		hasTaughtBefore: z.boolean().nullable(),

		preferredTimeSlots: z.array(
			z.enum(values(TIME_SLOTS) as [string, ...string[]]),
		),
		timeCommitment: z
			.string()
			.min(1, "Tell us how much time you can give")
			.refine((v) => values(TIME_COMMITMENTS).includes(v), {
				message: "Choose one of the listed options",
			}),
		hasComputer: z.boolean().nullable(),
		hasStableInternet: z.boolean().nullable(),
		revenueExpectation: z.string().min(1, "Tell us your revenue expectation"),
		referenceNumber: z.string().min(1, "Reference number is required"),
		additionalComments: z.string(),
	})
	.refine((v) => v.hasTaughtBefore !== null, {
		message: "Let us know whether you have taught before",
		path: ["hasTaughtBefore"],
	});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
