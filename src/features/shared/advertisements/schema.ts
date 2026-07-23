import { z } from "zod";

export const AD_TYPES = ["banner", "popup", "inline", "announcement"] as const;
export const AD_PLACEMENTS = ["top", "bottom", "center", "course"] as const;

export const advertisementSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(AD_TYPES),
	placement: z.enum(AD_PLACEMENTS),
	screen: z.string(),
	courseId: z.string(),
	imageUrl: z.string(),
	linkUrl: z.string(),
	metadata: z.string().refine((val) => !val.trim() || isValidJson(val), {
		message: "Must be valid JSON",
	}),
	isPublished: z.boolean(),
});

function isValidJson(value: string) {
	try {
		JSON.parse(value);
		return true;
	} catch {
		return false;
	}
}

export type IAdvertisementFormValues = z.infer<typeof advertisementSchema>;
