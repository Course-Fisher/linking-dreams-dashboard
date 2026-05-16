import * as z from "zod";

// const documentSchema = z.object({
//     name: z.string().min(1, "Document name is required"),
//     url: z.url("Must be a valid URL"),
// });

export const instructorOnboardingFormSchema = z.object({
    // bio: z.string().min(10, "Bio must be at least 10 characters"),
    // qualifications: z.string().optional(),
    // expertiseAreas: z.string().optional(),
    // yearsOfExperience: z.coerce.number().min(0).optional(),
    // socialLinks: z.string().optional(),
    phoneNumber: z.string().length(10, "Phone number must be at least 10 characters"),
    profileImage: z.string(),
    // documents: z.array(documentSchema).optional(),
})
export type InstructorOnboardingFormSchema = z.infer<typeof instructorOnboardingFormSchema>