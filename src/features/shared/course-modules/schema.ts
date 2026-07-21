import { z } from "zod";
import { MODULE_STATUSES } from "./types";

export const moduleSchema = z.object({
	title: z.string().min(1, "Title is required"),
	description: z.string(),
	joinClassUrl: z.string(),
	recordedClassUrl: z.string(),
	startTime: z.string(),
	endTime: z.string(),
	isPublished: z.boolean(),
	status: z.enum(MODULE_STATUSES),
});

export type IModuleFormValues = z.infer<typeof moduleSchema>;

export const MODULE_DETAIL_TABS = [
	"materials",
	"attendance",
	"discussion",
	"progress",
] as const;

export type ModuleDetailTab = (typeof MODULE_DETAIL_TABS)[number];

export const MODULE_DETAIL_DEFAULT_TAB: ModuleDetailTab = "materials";

export const moduleDetailSearchSchema = z.object({
	tab: z.enum(MODULE_DETAIL_TABS).optional(),
});
