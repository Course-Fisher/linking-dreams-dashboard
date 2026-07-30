import { z } from "zod";
import { stripHtml } from "#/components/tiptap";
import { MODULE_STATUSES, MODULE_TYPES, OFFER_LAYOUTS } from "./types";

export const moduleSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z
		.string()
		.refine((html) => stripHtml(html).length > 0, "Description is required"),
	joinClassUrl: z.string(),
	recordedClassUrl: z.string(),
	startTime: z.string().min(1, "Start time is required"),
	endTime: z.string().min(1, "End time is required"),
	isPublished: z.boolean(),
	status: z.enum(MODULE_STATUSES),
	type: z.enum(MODULE_TYPES).default("regular"),
	offerData: z
		.object({
			ctaText: z.string().optional(),
			ctaUrl: z.string().optional(),
			choices: z
				.array(
					z.object({
						id: z.string(),
						label: z.string().min(1),
						description: z.string().optional(),
						couponId: z.number().optional(),
					}),
				)
				.optional(),
			image: z.string().optional(),
			layout: z.enum(OFFER_LAYOUTS).optional(),
		})
		.optional(),
});

export type IModuleFormValues = z.infer<typeof moduleSchema>;

export const MODULE_DETAIL_TABS = [
	"notes",
	"resources",
	"assignments",
	"announcements",
	"discussion",
	"progress",
	"responses",
] as const;

export type ModuleDetailTab = (typeof MODULE_DETAIL_TABS)[number];

export const MODULE_DETAIL_DEFAULT_TAB: ModuleDetailTab = "notes";

export const moduleDetailSearchSchema = z.object({
	tab: z.enum(MODULE_DETAIL_TABS).optional(),
});
