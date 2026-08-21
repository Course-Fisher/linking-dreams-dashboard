import { z } from "zod";
import { ALL } from "./constants";

export const instructorNotificationsSearchSchema = z.object({
	category: z.string().catch(ALL),
	type: z.string().catch(ALL),
	read: z.enum([ALL, "unread", "read"]).catch(ALL),
	page: z.number().int().min(1).catch(1),
	sortBy: z.enum(["createdAt", "type", "isRead"]).catch("createdAt"),
	sortOrder: z.enum(["asc", "desc"]).catch("desc"),
});

export type IInstructorNotificationsSearch = z.infer<
	typeof instructorNotificationsSearchSchema
>;
