import { z } from "zod";

export const notificationsSearchSchema = z.object({
	recipientId: z.string().catch(""),
	audience: z.enum(["all", "student", "instructor", "admin"]).catch("all"),
	category: z.string().catch("all"),
	type: z.string().catch(""),
	unreadOnly: z.boolean().catch(false),
	page: z.number().int().min(1).catch(1),
	sortBy: z.enum(["createdAt", "type", "isRead"]).catch("createdAt"),
	sortOrder: z.enum(["asc", "desc"]).catch("desc"),
});

export type INotificationsSearch = z.infer<typeof notificationsSearchSchema>;
