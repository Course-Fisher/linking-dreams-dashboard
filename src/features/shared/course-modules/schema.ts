import { z } from "zod";
import { stripHtml } from "#/components/tiptap";
import { MODULE_STATUSES } from "./types";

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
});

export type IModuleFormValues = z.infer<typeof moduleSchema>;

export const MODULE_DETAIL_TABS = [
	"announcements",
	"notes",
	"resources",
	"assignments",
	"discussion",
	"attendance",
	"progress",
] as const;

export type ModuleDetailTab = (typeof MODULE_DETAIL_TABS)[number];

export const MODULE_DETAIL_DEFAULT_TAB: ModuleDetailTab = "announcements";

export const moduleDetailSearchSchema = z.object({
	tab: z.enum(MODULE_DETAIL_TABS).optional(),
});
