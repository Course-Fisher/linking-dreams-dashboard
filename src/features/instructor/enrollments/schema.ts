import { z } from "zod";

export const ALL = "all";

export const enrollmentsListSearchSchema = z.object({
	enrollmentId: z.string().optional().catch(undefined),
	status: z
		.enum([ALL, "active", "completed", "cancelled", "refunded"])
		.catch(ALL)
		.default(ALL),
	courseId: z.string().catch("").default(""),
	page: z.number().int().min(1).catch(1).default(1),
	sortBy: z
		.enum(["enrolledAt", "completedAt", "pricePaid", "status", "crn"])
		.catch("enrolledAt")
		.default("enrolledAt"),
	sortOrder: z.enum(["asc", "desc"]).catch("desc").default("desc"),
});

export type IEnrollmentsListSearch = z.infer<
	typeof enrollmentsListSearchSchema
>;
