import { z } from "zod";

export const AD_TYPES = ["banner", "popup", "inline", "announcement"] as const;
export const AD_PLACEMENTS = ["top", "bottom", "center", "course"] as const;
export const AD_SCREENS = [
	"home",
	"course-detail",
	"checkout",
	"dashboard",
	"search",
] as const;

export const ANY_SCREEN = "any";

export const advertisementsSearchSchema = z.object({
	search: z.string().catch(""),
	type: z.string().catch("all"),
	placement: z.string().catch("all"),
	screen: z.string().catch("all"),
	status: z.string().catch("all"),
	page: z.number().int().min(1).catch(1),
});

export type IAdvertisementsSearch = z.infer<typeof advertisementsSearchSchema>;

export const advertisementSchema = z.object({
	title: z.string().min(1, "Title is required"),
	type: z.enum(AD_TYPES),
	placement: z.enum(AD_PLACEMENTS),
	screen: z.string(),
	courseId: z.string(),
	imageFile: z.instanceof(File).nullable(),
	linkUrl: z.string(),
});

export type IAdvertisementFormValues = z.infer<typeof advertisementSchema>;
