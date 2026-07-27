import { z } from "zod";

export const certificateTemplateSchema = z.object({
	title: z.string().min(1, "Title is required"),
	body: z.string().min(1, "Body text is required"),
	signatureName: z.string(),
	signatureTitle: z.string(),
	accentColor: z.string(),
	isActive: z.boolean(),
	logoFile: z.instanceof(File).nullable(),
	signatureFile: z.instanceof(File).nullable(),
});

export type ICertificateTemplateFormValues = z.infer<
	typeof certificateTemplateSchema
>;
