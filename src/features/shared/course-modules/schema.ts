import { z } from "zod";
import { stripHtml } from "#/components/tiptap";
import {
	isSlotType,
	MODULE_STATUSES,
	MODULE_TYPES,
	OFFER_LAYOUTS,
} from "./types";

export const CHOICE_SLOTS = 4;
export const MIN_FILLED_CHOICES = 2;

export function filledChoices<T extends { label: string }>(
	choices: T[] | undefined,
): T[] {
	return (choices ?? []).filter((choice) => choice.label.trim().length > 0);
}

export interface CourseWindow {
	startTime?: string | null;
	endTime?: string | null;
}

function sameOrBefore(a: string, b: string) {
	return startOfDay(new Date(a)) <= startOfDay(new Date(b));
}

function startOfDay(date: Date) {
	const day = new Date(date);
	day.setHours(0, 0, 0, 0);
	return day;
}

export const moduleSchema = z
	.object({
		title: z.string().min(1, "Title is required"),
		description: z
			.string()
			.refine((html) => stripHtml(html).length > 0, "Description is required"),
		joinClassUrl: z.string(),
		recordedClassUrl: z.string(),
		date: z.string(),
		liveStartedAt: z.string(),
		liveEndedAt: z.string(),
		isPublished: z.boolean(),
		status: z.enum(MODULE_STATUSES),
		cancellationReason: z.string(),
		type: z.enum(MODULE_TYPES),
		offerData: z
			.object({
				ctaUrl: z.string().optional(),
				choices: z
					.array(
						z.object({
							id: z.string(),
							label: z.string(),
							description: z.string().optional(),
							couponId: z.number().optional(),
						}),
					)
					.optional(),
				image: z.string().optional(),
				layout: z.enum(OFFER_LAYOUTS).optional(),
			})
			.or(z.undefined()),
	})
	.refine(
		(v) =>
			!isSlotType(v.type) ||
			v.offerData?.layout !== "choices" ||
			filledChoices(v.offerData.choices).length >= MIN_FILLED_CHOICES,
		{
			message: `Fill in at least ${MIN_FILLED_CHOICES} choices`,
			path: ["offerData", "choices"],
		},
	)
	.refine((v) => isSlotType(v.type) || v.liveStartedAt.trim().length > 0, {
		message: "Start time is required",
		path: ["liveStartedAt"],
	})
	.refine((v) => isSlotType(v.type) || v.liveEndedAt.trim().length > 0, {
		message: "End time is required",
		path: ["liveEndedAt"],
	})
	.refine(
		(v) =>
			!v.liveStartedAt.trim() ||
			!v.liveEndedAt.trim() ||
			new Date(v.liveStartedAt) < new Date(v.liveEndedAt),
		{
			message: "The class must end after it starts",
			path: ["liveEndedAt"],
		},
	);

export function buildModuleSchema(course: CourseWindow | undefined) {
	return moduleSchema
		.refine(
			(v) =>
				isSlotType(v.type) ||
				!v.liveStartedAt.trim() ||
				!course?.startTime ||
				sameOrBefore(course.startTime, v.liveStartedAt),
			{
				message: "This class starts before the course does",
				path: ["liveStartedAt"],
			},
		)
		.refine(
			(v) =>
				isSlotType(v.type) ||
				!v.liveEndedAt.trim() ||
				!course?.endTime ||
				sameOrBefore(v.liveEndedAt, course.endTime),
			{
				message: "This class ends after the course does",
				path: ["liveEndedAt"],
			},
		);
}

export type IModuleFormValues = z.infer<typeof moduleSchema>;

export const MODULE_DETAIL_TABS = [
	"notes",
	"resources",
	"assignments",
	"announcements",
	"progress",
	"responses",
] as const;

export type ModuleDetailTab = (typeof MODULE_DETAIL_TABS)[number];

export const MODULE_DETAIL_DEFAULT_TAB: ModuleDetailTab = "notes";

export const moduleDetailSearchSchema = z.object({
	tab: z.enum(MODULE_DETAIL_TABS).optional(),
});
