import { z } from "zod";

export const sectionSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	isPublished: z.boolean(),
	// Set to allow purchasing this section on its own, separate from the
	// whole course. Nullable (not optional) so useAppForm's defaultValues
	// keeps the key present — null means "unset".
	price: z.number().min(0).nullable(),
});

export type ICreateSectionPayload = z.infer<typeof sectionSchema>;
export type IUpdateSectionPayload = Partial<ICreateSectionPayload>;
