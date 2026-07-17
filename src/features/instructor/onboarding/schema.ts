import * as z from "zod";

export const BIO_MIN_LENGTH = 50;
export const BIO_MAX_LENGTH = 1000;
export const HEADLINE_MAX_LENGTH = 60;

/**
 * The finished application, as validated on final submit. Individual wizard
 * steps gate their own Continue button (see `views/steps.tsx`); this is the
 * whole-form check that runs before the profile goes to review, and it mirrors
 * the backend's `REQUIRED_FOR_SUBMISSION` rule.
 */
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
	// Edited as a list for the chip-style editor, but sent as comma-separated
	// text — the column is plain text and admin review renders it verbatim.
	expertiseAreas: z
		.array(z.string().trim().min(1))
		.min(1, "Add at least one area of expertise"),
	// Not coerced — NumberField already hands back a number, and z.coerce would
	// widen the schema's input type to `unknown` and break the form's typing.
	yearsOfExperience: z.number().min(0).max(70),
	phoneNumber: z.string().length(10, "Phone number must be exactly 10 digits"),
	socialLinks: z.string(),
});

export type InstructorOnboardingFormSchema = z.infer<
	typeof instructorOnboardingFormSchema
>;
